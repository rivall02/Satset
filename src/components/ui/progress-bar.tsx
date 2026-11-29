import { cn } from "./cn";

export function ProgressBar({
  value,
  label,
  fill = "green",
  showValue = true,
  className,
}: {
  /** 0 sampai 100 */
  value: number;
  /** Nama untuk pembaca layar */
  label: string;
  /** "blue" untuk dipakai di dalam kartu hijau */
  fill?: "green" | "blue";
  showValue?: boolean;
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3.5 flex-1 overflow-hidden rounded-full border border-[var(--color-line)] bg-[var(--color-navy)]"
      >
        <div
          className={cn(
            "satset-fill h-full w-full origin-left rounded-full transition-transform duration-[var(--duration-celebration)]",
            fill === "blue" ? "bg-[var(--color-blue)]" : "bg-[var(--color-green)]"
          )}
          style={{ transform: `translateX(${v - 100}%)` }}
        />
      </div>
      {showValue && <span className="text-base font-bold tabular-nums">{v}%</span>}
    </div>
  );
}
