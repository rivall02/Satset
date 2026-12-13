import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

type ClassroomDate = { year: number; month: number; day: number };
type ClassroomTime = { hours?: number; minutes?: number; seconds?: number; nanos?: number };

export type ClassroomWork = {
  id: string;
  title: string;
  description?: string;
  alternateLink?: string;
  dueDate?: ClassroomDate;
  dueTime?: ClassroomTime;
};

export function classroomTaskId(userId: string, courseId: string, workId: string) {
  const digest = createHash("sha256").update(JSON.stringify([userId, courseId, workId])).digest("hex");
  return `classroom_${digest.slice(0, 40)}`;
}

export function classroomDueAt(item: Pick<ClassroomWork, "dueDate" | "dueTime">): Date | null {
  if (!item.dueDate) return null;
  const { year, month, day } = item.dueDate;
  const time = item.dueTime;
  const result = new Date(Date.UTC(
    year, month - 1, day,
    time?.hours ?? 23, time?.minutes ?? 59,
    time?.seconds ?? 0, Math.floor((time?.nanos ?? 0) / 1_000_000),
  ));
  return Number.isNaN(result.getTime()) ? null : result;
}

export async function syncClassroomTask({
  userId,
  sessionId,
  course,
  item,
  isDone,
}: {
  userId: string;
  sessionId: string | null;
  course: { id: string; name: string };
  item: ClassroomWork;
  isDone: boolean;
}) {
  const id = classroomTaskId(userId, course.id, item.id);
  const data = {
    title: item.title,
    description: item.description?.slice(0, 1000) ?? null,
    subject: course.name,
    dueDate: classroomDueAt(item),
    ...(item.alternateLink && { sourceUrl: item.alternateLink }),
    ...(isDone && { status: "DONE" }),
  };

  // Adopt tasks made by the older URL-based sync before using the stable key.
  if (item.alternateLink) {
    const legacy = await prisma.task.findFirst({
      where: { userId, sourceUrl: item.alternateLink, id: { not: id } },
      select: { id: true },
    });
    if (legacy) {
      try {
        await prisma.task.update({
          where: { id: legacy.id },
          data: { ...data, id },
        });
        return;
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") throw error;
      }
    }
  }

  await prisma.task.upsert({
    where: { id },
    create: {
      id,
      ...data,
      status: isDone ? "DONE" : "TODO",
      priority: "MEDIUM",
      sourceUrl: item.alternateLink ?? null,
      userId,
      sessionId,
    },
    update: data,
  });
}
