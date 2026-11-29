import type { ReactNode } from "react";
import { cn } from "./cn";

/** Kerangka halaman seperti di prototipe: Headline, keterangan, aksi, lalu isi dengan jarak 24 px. */
export function PageShell({
  title,
  desc,
  actions,
  narrow,
  children,
}: {
  title: string;
  desc?: ReactNode;
  actions?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex w-full flex-col gap-6", narrow && "max-w-2xl")}>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="type-headline text-text">{title}</h1>
          {desc && <p className="t-body mt-2 text-text-secondary">{desc}</p>}
        </div>
        {actions && <div className="grid grid-cols-2 gap-2 lg:flex">{actions}</div>}
      </header>
      {children}
    </div>
  );
}
