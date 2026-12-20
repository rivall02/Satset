import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UpgradeActions } from "./upgrade-actions";

export default async function AdminDashboardPage() {
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  if (user?.role !== "ADMIN") {
    redirect("/app");
  }

  const userCount = await prisma.user.count();
  const taskCount = await prisma.task.count();
  const noteCount = await prisma.note.count();
  const pendingUpgrades = await prisma.user.findMany({
    where: { subscriptionPlan: "PENDING_PRO" },
    select: { id: true, name: true, email: true },
    orderBy: { id: "asc" },
  });

  return (
    <div className="bg-grid min-h-screen bg-[var(--color-bg)] p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="type-headline text-[var(--color-text)]">Admin Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm">
            <h3 className="text-sm font-medium text-[var(--color-text-muted)]">Total Users</h3>
            <p className="text-4xl font-bold text-[var(--color-primary-text)] mt-2">{userCount}</p>
          </div>
          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm">
            <h3 className="text-sm font-medium text-[var(--color-text-muted)]">Total Tasks</h3>
            <p className="text-4xl font-bold text-[var(--color-primary-text)] mt-2">{taskCount}</p>
          </div>
          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm">
            <h3 className="text-sm font-medium text-[var(--color-text-muted)]">Total Notes</h3>
            <p className="text-4xl font-bold text-[var(--color-primary-text)] mt-2">{noteCount}</p>
          </div>
        </div>
        <section className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h2 className="text-xl font-semibold">Permintaan paket Pro</h2>
          {pendingUpgrades.length === 0 ? <p className="mt-3">Belum ada permintaan.</p> : (
            <div className="mt-4 space-y-4">
              {pendingUpgrades.map((requester) => <div key={requester.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                <p>{requester.name ?? requester.email ?? requester.id} {requester.name && requester.email ? `(${requester.email})` : ""}</p>
                <UpgradeActions userId={requester.id} />
              </div>)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
