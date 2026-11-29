import type { ElementType, ReactNode } from "react";
import { cn } from "./cn";

/** Judul Anton huruf kapital. Paling banyak satu atau dua kata disorot. */
export function DisplayHeading({
  as: Tag = "h1",
  size = "display",
  className,
  children,
}: {
  as?: ElementType;
  size?: "display" | "headline";
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cn(size === "display" ? "type-display" : "type-headline", className)}>{children}</Tag>;
}

/**
 * Kata kunci judul. Mode gelap: teks hijau. Mode terang: pill hijau dengan teks navy,
 * karena hijau sebagai teks di latar terang tidak cukup kontras.
 */
export function KeyWord({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-[var(--color-green)] px-[0.25em] leading-[1.05] text-[var(--color-navy)] dark:bg-transparent dark:px-0 dark:text-[var(--color-green)]">
      {children}
    </span>
  );
}

/** Satu kata di dalam judul Display, dibungkus pill bergaris putus-putus */
export function HighlightPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full border-2 border-dashed border-[var(--color-navy)] bg-[var(--color-green)] px-[13px] py-[2px] leading-[0.95] text-[var(--color-navy)]">
      {children}
    </span>
  );
}

/** Judul seksi dengan tautan "buka" di kanan */
export function SectionHeader({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3">
      <h2 className="type-headline text-[var(--color-text)]">{title}</h2>
      {action}
    </div>
  );
}
