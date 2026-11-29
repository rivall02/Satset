import Link from "next/link";
import type { ReactNode } from "react";
import { SatsetLogo } from "@/components/brand/logo";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4">
          <Link href="/" aria-label="Beranda Satset" className="flex min-h-11 items-center">
            <SatsetLogo size={36} wordmarkClassName="text-2xl" />
          </Link>
          <nav aria-label="Dokumen legal" className="flex flex-wrap gap-x-5">
            <Link href="/privacy" className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline underline-offset-4">Privasi</Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline underline-offset-4">Ketentuan</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10 sm:py-16">
        <article className="flex flex-col gap-8 break-words text-base leading-7 text-text-secondary [&_h2]:mb-2 [&_h2]:text-balance [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-text [&_li]:text-pretty [&_li+li]:mt-2 [&_p]:text-pretty [&_p+p]:mt-3 [&_section]:scroll-mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </article>
      </main>
    </div>
  );
}
