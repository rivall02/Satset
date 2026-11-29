"use client";

import { SatsetMark } from "@/components/brand/logo";

export default function OfflinePage() {
  return (
    <main className="bg-grid flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--color-bg)] p-8 text-center text-[var(--color-text)]">
      <SatsetMark size={72} className="mb-6" />
      <h1 className="type-headline mb-3">Kamu sedang offline</h1>
      <p className="max-w-xs text-sm leading-relaxed text-[var(--color-text-secondary)]">
        Koneksi internetmu terputus. Periksa jaringan, lalu coba lagi.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 h-12 rounded-full bg-[var(--color-primary)] px-8 text-sm font-semibold text-[var(--color-on-primary)] transition-transform active:scale-[0.98]"
      >
        Coba Lagi
      </button>
    </main>
  );
}
