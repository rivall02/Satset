import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SessionPicker from "./picker";

export const metadata = { title: "Pilih Sesi - Satset" };

export default async function SessionsPage() {
  const account = await auth();
  if (!account?.user?.id) redirect("/login");

  const [user, sessions] = await Promise.all([
    prisma.user.findUnique({ where: { id: account.user.id }, select: { activeSessionId: true } }),
    prisma.studySession.findMany({
      where: { userId: account.user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, startDate: true, endDate: true, isAllTime: true },
    }),
  ]);

  return <SessionPicker sessions={sessions} activeSessionId={user?.activeSessionId ?? null} />;
}
