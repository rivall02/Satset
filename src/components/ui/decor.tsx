import type { ReactNode } from "react";
import { cn } from "./cn";

/** Latar kertas berpetak. Hanya untuk latar halaman, bukan di dalam kartu. */
export function GridBackground({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("bg-grid bg-[var(--color-bg)]", className)}>{children}</div>;
}

const shapes = {
  /* Bintang empat sudut, rasio dalam 0,3 seperti di file desain */
  star: {
    box: 32,
    body: <path d="M16 0 19.39 12.61 32 16 19.39 19.39 16 32 12.61 19.39 0 16 12.61 12.61Z" fill="currentColor" />,
  },
  /* Planet biru bergaris navy dengan cincin hijau */
  planet: {
    box: 72,
    body: (
      <>
        <circle cx="36" cy="36" r="21" fill="var(--color-blue)" stroke="var(--color-navy)" strokeWidth="2" />
        <ellipse cx="34" cy="8" rx="32" ry="6" transform="translate(6.14 17.88) rotate(18.1)" fill="none" stroke="var(--color-green)" strokeWidth="4" />
      </>
    ),
  },
  cap: {
    box: 24,
    body: <path d="M12 4 0 9.5 12 15l12-5.5L12 4Zm-7 9v4.5c1.8 1.7 4.2 2.5 7 2.5s5.2-.8 7-2.5V13l-7 3.2L5 13Z" fill="currentColor" />,
  },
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
  const { box, body } = shapes[shape];
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      className={cn("pointer-events-none overflow-visible", shape === "planet" ? "satset-float-late" : "satset-float", colors[color], className)}
    >
      {body}
    </svg>
  );
}
