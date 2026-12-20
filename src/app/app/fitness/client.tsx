"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { disconnectStrava, syncStrava } from "@/lib/actions";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { IconFire, IconHeartbeat, IconPersonSimpleRun, IconTimer } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";

type Activity = {
  id: string;
  title: string;
  type: string;
  duration: number | null;
  calories: number | null;
  createdAt: Date;
};

export default function FitnessClient({
  initialActivities,
  hasStrava,
}: {
  initialActivities: Activity[];
  hasStrava: boolean;
}) {
  const [activities, setActivities] = useState(initialActivities);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const handleSync = async () => {
    if (!hasStrava) {
      await signIn("strava", { callbackUrl: "/app/fitness" });
      return;
    }

    setIsSyncing(true);
    const toastId = toast.loading("Menyinkronkan data aktivitas Strava...");
    try {
      const result = await syncStrava();
      if (result.success) {
        toast.success(result.message || `Berhasil menyinkronkan ${result.count} aktivitas.`, { id: toastId });
        window.location.reload();
      } else {
        toast.info(result.message || "Tidak ada aktivitas baru.", { id: toastId });
      }
    } catch (e: any) {
      toast.error(e.message || "Gagal menyinkronkan Strava.", { id: toastId });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    setIsDisconnecting(true);
    try {
      await disconnectStrava();
      toast.success("Strava diputuskan. Riwayat aktivitas di Satset tetap tersimpan.");
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memutuskan Strava.");
    } finally {
      setIsDisconnecting(false);
    }
  };

  const totalCalories = activities.reduce((acc, curr) => acc + (curr.calories || 0), 0);
  const totalDuration = activities.reduce((acc, curr) => acc + (curr.duration || 0), 0);
  const stats = [
    { icon: IconFire, value: totalCalories.toLocaleString("id-ID"), label: "Kalori Terbakar" },
    { icon: IconTimer, value: totalDuration >= 60 ? `${Math.floor(totalDuration / 60)} j ${totalDuration % 60} m` : `${totalDuration} m`, label: "Total Durasi" },
    { icon: IconPersonSimpleRun, value: String(activities.length), label: "Total Aktivitas" },
  ];

  return (
    <PageShell title="Kebugaran & Olahraga" desc="Aktivitas dari Strava dan rekap kalori.">
      <p className="t-label flex items-center gap-2 text-text-secondary">
        <span className="size-4 rounded-[4px] bg-strava" />
        {hasStrava ? "Strava terhubung" : "Strava belum terhubung"}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" loading={isSyncing} disabled={isDisconnecting} onClick={handleSync} className="lg:w-fit">
          {isSyncing ? "Menyinkronkan..." : hasStrava ? "Sync Strava" : "Hubungkan Strava"}
        </Button>
        {hasStrava && <Button variant="ghost" disabled={isSyncing || isDisconnecting} onClick={handleDisconnect}>{isDisconnecting ? "Memutuskan..." : "Putuskan Strava"}</Button>}
      </div>

      {activities.length === 0 ? (
        <EmptyState
          icon={<IconHeartbeat />}
          title="Belum ada aktivitas."
          description="Hubungkan Strava untuk mencatat lari, sepeda, dan olahraga lain."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className="grid grid-cols-3 content-start gap-2">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col gap-1.5 rounded-md border border-line bg-surface p-4">
                <Icon size={22} />
                <p className="t-headline">{value}</p>
                <p className="t-label text-text-secondary">{label}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="t-headline">Riwayat</h2>
            {activities.map((act, i) => (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 8) * 0.05 }}
                className="flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3"
              >
                <IconPersonSimpleRun size={22} />
                <div className="min-w-0">
                  <p className="t-title truncate">{act.title}</p>
                  <p className="t-label text-text-secondary">
                    {new Date(act.createdAt).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })}
                    {act.duration ? ` · ${act.duration} menit` : ""}
                    {act.calories ? ` · ${act.calories} kkal` : ""}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}
