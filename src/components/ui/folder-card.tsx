import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { IconArrowRight } from "./icons";

export type FolderTone = "green" | "blue" | "mint" | "navy";

/* "mint" memakai token folder ketiga: mint di mode gelap, navy di mode terang. */
const tones: Record<FolderTone, string> = {
  green: "[--folder:var(--color-folder-1)] [--on-folder:var(--color-on-folder-1)]",
  blue: "[--folder:var(--color-folder-2)] [--on-folder:var(--color-on-folder-2)]",
  mint: "[--folder:var(--color-folder-3)] [--on-folder:var(--color-on-folder-3)]",
  navy: "[--folder:var(--color-navy)] [--on-folder:var(--color-cloud)]",
};

export function FolderCard({
  tone = "green",
  size = "lg",
  tab,
  href,
  onClick,
  className,
  children,
}: {
  tone?: FolderTone;
  size?: "lg" | "sm";
  /** Label di tab, hanya untuk ukuran besar */
  tab?: ReactNode;
  /** Bila diisi, seluruh kartu bisa diklik */
  href?: string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const lg = size === "lg";
  const inner = (
    <>
      <span
        className={cn(
          "absolute left-0 top-0 flex items-start bg-[var(--folder)] text-xs font-semibold",
          lg ? "h-10 min-w-[150px] max-w-[75%] rounded-t-[18px] px-[18px] pt-1.5" : "h-[42px] w-[58px] rounded-t-[15px]"
        )}
      >
        {lg ? <span className="truncate">{tab}</span> : null}
      </span>
      <span
        className={cn(
          "relative block h-full bg-[var(--folder)]",
          lg ? "rounded-[22px] rounded-tl-none p-5" : "rounded-[15px] rounded-tl-none px-3 py-3.5"
        )}
      >
        {children}
      </span>
    </>
  );
  const classes = cn(
    "relative flex flex-col text-[var(--on-folder)]",
    lg ? "pt-6" : "pt-[18px]",
    tones[tone],
    className
  );
  if (href) {
    return (
      <Link
        href={href}
        className={cn(classes, "satset-lift active:scale-[0.98]")}
      >
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(classes, "satset-lift cursor-pointer text-left active:scale-[0.98]")}>
        {inner}
      </button>
    );
  }
  return <div className={classes}>{inner}</div>;
}

/** Lingkaran panah di pojok kartu sebagai penanda "buka" */
export function ArrowBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-[46px] shrink-0 items-center justify-center rounded-full bg-[var(--color-white)] text-[var(--color-navy)]",
        className
      )}
    >
      <span className="satset-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[var(--color-navy)]" />
      <IconArrowRight />
    </span>
  );
}
