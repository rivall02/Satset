import type { ReactNode } from "react";
import { cn } from "./cn";

/** Latar kertas berpetak. Hanya untuk latar halaman, bukan di dalam kartu. */
export function GridBackground({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("bg-grid bg-[var(--color-bg)]", className)}>{children}</div>;
}

const shapes = {
  star: <path d="M12 0c1.2 7 4.8 10.800 12 12-7.200 1.200-10.800 5-12 12-1.200-7-4.800-10.800-12-12 7.200-1.200 10.800-5 12-12Z" fill="currentColor" />,
  planet: (
    <>
      <circle cx="12" cy="12" r="6.5" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="11.5" ry="3.600" fill="none" stroke="currentColor" strokeWidth="1.600" transform="rotate(-22 12 12)" />
    </>
  ),
  cap: (
    <path d="M12 4 0 9.500 12 15l12-5.500L12 4Zm-7 9v4.500c1.800 1.700 4.200 2.500 7 2.500s5.200-.800 7-2.500V13l-7 3.200L5 13Z" fill="currentColor" />
  ),
};

const colors = {
  green: "text-[var(--color-green)]",
  blue: "text-[var(--color-link)]",
  mint: "text-[var(--color-folder-3)]",
};

/** Hiasan di sekitar judul. Paling banyak tiga per layar dan tidak menutupi teks. */
export function Sticker({
  shape,
  color = "green",
  size = 24,
  className,
}: {
  shape: keyof typeof shapes;
  color?: keyof typeof colors;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={cn("pointer-events-none", colors[color], className)}
    >
      {shapes[shape]}
    </svg>
  );
}
