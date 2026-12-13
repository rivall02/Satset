import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

type ClassroomAttachment = {
  driveFile?: { driveFile?: { title?: string; alternateLink?: string; mimeType?: string; size?: string } };
  link?: { title?: string; url?: string };
  youtubeVideo?: { title?: string; alternateLink?: string };
};

type ClassroomItem = { id: string; creationTime?: string; materials?: ClassroomAttachment[] };
type ClassroomCourse = { id: string; name: string; description?: string };

async function getPages<T>(url: string, accessToken: string, key: string): Promise<T[]> {
  const items: T[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < 20; page++) {
    const endpoint = new URL(url);
    if (pageToken) endpoint.searchParams.set("pageToken", pageToken);
    const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!response.ok) throw new Error(`Classroom ${key} returned HTTP ${response.status}`);
    const data = await response.json();
    items.push(...(data[key] || []));
    pageToken = data.nextPageToken;
    if (!pageToken) return items;
  }
  logger.warn("Classroom pagination capped", { resource: key });
  return items;
}

export async function syncMaterialsForUser(userId: string, accessToken: string, selectedCourseIds?: string[]) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeSessionId: true } });
  const courses: ClassroomCourse[] = selectedCourseIds
    ? await Promise.all(selectedCourseIds.slice(0, 10).map(async (id) => {
        const response = await fetch(`https://classroom.googleapis.com/v1/courses/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${accessToken}` } });
        if (!response.ok) throw new Error(`Classroom course returned HTTP ${response.status}`);
        return response.json();
      }))
    : (await getPages<ClassroomCourse>("https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE", accessToken, "courses")).slice(0, 10);

  let documents = 0;
  for (const classroomCourse of courses) {
    const courseId = `${userId}-${classroomCourse.id}`;
    const course = await prisma.course.upsert({
      where: { id: courseId },
      create: { id: courseId, userId, sessionId: user?.activeSessionId ?? null, courseId: classroomCourse.id, title: classroomCourse.name, description: classroomCourse.description || null },
      update: { sessionId: user?.activeSessionId ?? null, title: classroomCourse.name, description: classroomCourse.description || null },
    });
    for (const resource of ["courseWorkMaterials", "courseWork"] as const) {
      const items = await getPages<ClassroomItem>(`https://classroom.googleapis.com/v1/courses/${encodeURIComponent(classroomCourse.id)}/${resource}`, accessToken, resource);
      for (const item of items.slice(0, 200)) {
        for (const attachment of item.materials || []) {
          const file = attachment.driveFile?.driveFile;
          const title = file?.title || attachment.link?.title || attachment.youtubeVideo?.title;
          const fileUrl = file?.alternateLink || attachment.link?.url || attachment.youtubeVideo?.alternateLink;
          if (!title || !fileUrl) continue;
          const externalId = `${classroomCourse.id}:${resource}:${item.id}:${createHash("sha256").update(fileUrl).digest("hex").slice(0, 16)}`;
          const id = `classroom-${createHash("sha256").update(`${userId}:${externalId}`).digest("hex")}`;
          const data = { title, fileUrl, mimeType: file?.mimeType || "text/html", fileSize: file?.size ? Number(file.size) : null, classroomId: externalId, classroomUrl: fileUrl, courseId: course.id };
          const existing = await prisma.document.findFirst({ where: { userId, courseId: course.id, OR: [{ id }, { classroomId: item.id, fileUrl }, { classroomId: externalId }] }, select: { id: true } });
          if (existing) {
            await prisma.document.update({ where: { id: existing.id }, data });
          } else {
            await prisma.document.upsert({ where: { id }, create: { id, userId, content: `Materi dari Google Classroom: ${classroomCourse.name}`, ...data }, update: data });
            documents++;
          }
        }
      }
    }
  }
  logger.info("Classroom materials synced", { courseCount: courses.length, documentCount: documents });
  return { courses: courses.length, documents };
}
