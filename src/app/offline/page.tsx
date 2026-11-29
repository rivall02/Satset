"use client";

import { SatsetLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="bg-grid flex min-h-dvh flex-col items-center justify-center gap-6 bg-bg px-6 py-12 text-center text-text">
      <SatsetLogo size={48} wordmarkClassName="text-2xl" />
      <h1 className="type-display text-[clamp(30px,9.5vw,48px)]">Kamu sedang offline</h1>
      <p className="t-body text-text-secondary">
        Cek koneksi internetmu, lalu coba lagi.
      </p>
      <Button onClick={() => window.location.reload()}>Coba Lagi</Button>
    </main>
  );
}
