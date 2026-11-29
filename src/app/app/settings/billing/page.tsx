"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { getUserProfile } from "@/lib/actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { IconCheck } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";

export default function BillingPage() {
  const [profile, setProfile] = useState<{ subscriptionPlan: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserProfile().then((data) => {
      setProfile(data as any);
      setLoading(false);
    });
  }, []);

  const isPro = profile?.subscriptionPlan === "PRO";

  const handleUpgradeClick = () => {
    toast.info("Integrasi pembayaran online (Stripe/Midtrans) sedang dalam tahap konfigurasi. Hubungi administrator untuk akses awal.");
  };

  const plans = [
    { id: "FREE", name: "Dasar", price: "Rp0", features: ["Catatan dan tugas", "Kalender dan jadwal kuliah", "Strava dan XP"] },
    { id: "PRO", name: "Pro", price: "Rp49.000", features: ["Semua fitur Dasar", "Asisten AI", "Penjadwalan otomatis", "Penyimpanan dokumen hingga 500 MB"] },
  ];

  return (
    <PageShell title="Paket" desc="Pilih paket yang pas untuk semestermu.">
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        {plans.map((plan) => {
          const active = (plan.id === "PRO") === isPro;
          return (
            <section key={plan.id} className={cn("flex flex-col gap-3 rounded-lg bg-surface p-5", active ? "border-2 border-accent" : "border border-line")}>
              <div className="flex items-center gap-2">
                <h2 className="t-headline flex-1">Paket {plan.name}</h2>
                {active && !loading && (
                  <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-semibold text-on-accent">
                    <IconCheck size={14} />
                    Paket aktif
                  </span>
                )}
              </div>
              <p className="flex items-baseline gap-1">
                <span className="t-display !text-[3rem] !normal-case">{plan.price}</span>
                <span className="t-label text-text-secondary">/bulan</span>
              </p>
              {plan.features.map((f) => (
                <p key={f} className="t-body flex items-center gap-2">
                  <IconCheck size={16} />
                  {f}
                </p>
              ))}
              {plan.id === "PRO" && !isPro && (
                <>
                  <Button className="w-full" onClick={handleUpgradeClick}>Upgrade ke Pro (Hubungi Admin)</Button>
                  <p className="t-label text-text-secondary">Pembayaran otomatis segera hadir.</p>
                </>
              )}
            </section>
          );
        })}
      </div>
    </PageShell>
  );
}
