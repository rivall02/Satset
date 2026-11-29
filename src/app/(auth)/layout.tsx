import { ReactNode } from "react";
import Link from "next/link";
import { SatsetLogo } from "@/components/brand/logo";
import { Sticker } from "@/components/ui/decor";
import { IconGraduationCap } from "@/components/ui/icons";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-grid grid min-h-dvh bg-bg lg:grid-cols-[57%_43%]">
      <div className="flex min-w-0 flex-col gap-6 px-6 pb-12 pt-3 lg:justify-center lg:px-[14.6%] lg:py-12">
        <Link href="/" aria-label="Satset" className="inline-flex self-start">
          <SatsetLogo size={36} wordmarkClassName="text-2xl" />
        </Link>
        {children}
      </div>
      <aside className="relative hidden min-w-0 flex-col justify-center gap-6 overflow-hidden bg-surface px-10 xl:px-16 lg:flex">
        <h2 className="type-display text-[clamp(42px,4.45vw,64px)] [text-wrap:wrap]">
          Semester Rapi,<br />
          Beres <span className="inline-block rounded-full border-2 border-dashed border-navy bg-accent px-3 text-on-accent">Satset.</span>
        </h2>
        <p className="t-body text-text-secondary">Tugas, jadwal, catatan, dan mata kuliah dalam satu tempat.</p>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Sticker shape="star" size={40} className="absolute right-[16%] top-[9%] [animation:none]!" />
          <Sticker shape="planet" size={72} className="absolute bottom-[23%] right-[14%] [animation:none]!" />
          <span className="absolute bottom-[16%] left-[14%] grid size-14 place-items-center rounded-full border-2 border-navy bg-mint text-navy">
            <IconGraduationCap size={32} />
          </span>
        </div>
      </aside>
    </main>
  );
}
