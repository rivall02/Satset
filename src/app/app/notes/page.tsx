import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import NotesClient from "./client";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Catatan - Satset",
};

export default async function NotesPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Get active session ID for filtering
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { activeSessionId: true },
  });
  const activeSessionId = user?.activeSessionId ?? null;

  // Fetch notes with full content
  const notes = await prisma.note.findMany({
    where: {
      userId: session.user.id,
      ...(activeSessionId ? { sessionId: activeSessionId } : {}),
    },
    orderBy: { updatedAt: "desc" },
  });

  const courses = await prisma.course.findMany({
    where: { userId: session.user.id, ...(activeSessionId ? { sessionId: activeSessionId } : {}) },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  const mappedNotes = notes.map((n) => ({
    id: n.id,
    title: n.title,
    content: n.content || "",
    preview: n.content ? n.content.slice(0, 100) : "",
    subject: courses.find((course) => course.id === n.courseId)?.title ?? "Umum",
    courseId: n.courseId,
    visibility: n.visibility as "public" | "private",
    updatedAt: new Date(n.updatedAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return <NotesClient initialNotes={mappedNotes} courses={courses} />;
}
