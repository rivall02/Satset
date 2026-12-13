import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getValidGoogleToken } from "@/lib/classroom";
import { syncMaterialsForUser } from "@/lib/classroom-materials";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const account = await prisma.account.findFirst({ where: { userId: session.user.id, provider: "google" } });
  if (!account) return NextResponse.json({ error: "Google account not connected" }, { status: 400 });
  const token = await getValidGoogleToken(account);
  if (!token) return NextResponse.json({ error: "Google token expired" }, { status: 401 });
  try {
    const body = await request.json();
    if (!Array.isArray(body.courseIds) || body.courseIds.length === 0 || body.courseIds.some((id: unknown) => typeof id !== "string" || !id)) {
      return NextResponse.json({ error: "No courses selected" }, { status: 400 });
    }
    const result = await syncMaterialsForUser(session.user.id, token, body.courseIds);
    return NextResponse.json({ success: true, syncedCourses: result.courses, syncedDocuments: result.documents, message: `Berhasil menyinkronkan ${result.documents} materi dari ${result.courses} kelas.` });
  } catch (error) {
    logger.error("Classroom materials sync failed", error instanceof Error ? { name: error.name } : {});
    return NextResponse.json({ error: "Failed to sync materials" }, { status: 500 });
  }
}
