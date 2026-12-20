"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { cancelProUpgrade, getBillingStatus, requestProUpgrade } from "@/lib/actions";
import { toast } from "sonner";

type BillingStatus = Awaited<ReturnType<typeof getBillingStatus>>;

export default function BillingPage() {
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getBillingStatus().then(setStatus).catch(() => toast.error("Status paket gagal dimuat."));
  }, []);

  async function changeRequest(cancel: boolean) {
    setBusy(true);
    try {
      if (cancel) await cancelProUpgrade();
      else await requestProUpgrade();
      setStatus(await getBillingStatus());
      toast.success(cancel ? "Permintaan Pro dibatalkan." : "Permintaan Pro dikirim ke admin.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Permintaan gagal diproses.");
    } finally {
      setBusy(false);
    }
  }

  const pending = status?.plan === "PENDING_PRO";
  const isPro = status?.plan === "PRO";
  const usedMb = (status?.usedBytes ?? 0) / 1024 / 1024;
  const quotaMb = (status?.quotaBytes ?? 50 * 1024 * 1024) / 1024 / 1024;

  return (
    <PageShell title="Paket" desc="Lihat paket dan penggunaan penyimpanan dokumenmu.">
      <div className="space-y-5">
        <section className="rounded-lg border border-line bg-surface p-5">
          <p className="t-label text-text-secondary">Paket saat ini</p>
          <h2 className="t-headline mt-1">{status ? (isPro ? "Pro" : "Dasar") : "Memuat…"}</h2>
          <p className="t-body mt-2">Dokumen tersimpan: {usedMb.toFixed(1)} MB dari {quotaMb} MB</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Penggunaan penyimpanan dokumen" aria-valuenow={Math.min(100, Math.round(usedMb / quotaMb * 100))} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, usedMb / quotaMb * 100)}%` }} />
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-lg border border-line bg-surface p-5">
            <h2 className="t-headline">Dasar</h2>
            <p className="t-body mt-3">Catatan, tugas, kalender, Strava, XP, asisten AI, dan penjadwalan otomatis.</p>
            <p className="t-body mt-2 font-semibold">50 MB penyimpanan dokumen</p>
          </section>
          <section className="rounded-lg border border-accent bg-surface p-5">
            <h2 className="t-headline">Pro</h2>
            <p className="t-body mt-3">Semua fitur Dasar dengan ruang dokumen lebih besar.</p>
            <p className="t-body mt-2 font-semibold">500 MB penyimpanan dokumen</p>
            {status && !isPro && (
              <div className="mt-5 space-y-2">
                <Button disabled={busy} onClick={() => changeRequest(Boolean(pending))}>
                  {pending ? "Batalkan permintaan" : "Ajukan Pro ke admin"}
                </Button>
                <p className="t-label text-text-secondary">
                  {pending ? "Permintaanmu menunggu keputusan admin. Paket Dasar tetap aktif sementara." : "Admin akan meninjau permintaanmu. Pembayaran otomatis belum tersedia."}
                </p>
              </div>
            )}
            {isPro && <p className="t-label mt-4 text-text-secondary">Paket Pro aktif.</p>}
          </section>
        </div>
      </div>
    </PageShell>
  );
}
