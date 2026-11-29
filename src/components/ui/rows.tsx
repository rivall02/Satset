import { Check } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cn } from "./cn";

const timeTones = {
  blue: "bg-[var(--color-blue)] text-[var(--color-cloud)]",
  green: "bg-[var(--color-green)] text-[var(--color-navy)]",
  mint: "bg-[var(--color-folder-3)] text-[var(--color-on-folder-3)]",
};
export type TimeTone = keyof typeof timeTones;

const rowBase =
  "flex items-center gap-3 rounded-[18px] border border-[var(--color-line)] bg-[var(--color-surface)] p-3";

function StatusRing({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
        done
          ? "border-[var(--color-green)] bg-[var(--color-green)] text-[var(--color-navy)]"
          : "border-[var(--color-control-border)]"
      )}
    >
      {done && <Check size={10} weight="bold" />}
    </span>
  );
}

export function ScheduleRow({
  time,
  title,
  detail,
  tone = "blue",
  done,
  className,
}: {
  time: string;
  title: string;
  detail?: ReactNode;
  tone?: TimeTone;
  /** Isi hanya bila jadwal memang punya status selesai */
  done?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(rowBase, className)}>
      <span
        className={cn(
          "flex min-h-12 w-16 shrink-0 items-center justify-center rounded-xl px-1 text-center text-xs font-bold tabular-nums",
          timeTones[tone]
        )}
      >
        {time}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-[var(--color-text)]">{title}</p>
        {detail && <p className="truncate text-xs text-[var(--color-text-secondary)]">{detail}</p>}
      </div>
      {done !== undefined && (
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success-text)]">
          {done && "Selesai."}
          <StatusRing done={done} />
        </span>
      )}
    </div>
  );
}

export function TaskRow({
  title,
  meta,
  trailing,
  done = false,
  onToggle,
  className,
}: {
  title: string;
  meta?: ReactNode;
  trailing?: ReactNode;
  done?: boolean;
  onToggle?: () => void;
  className?: string;
}) {
  return (
    <div className={cn(rowBase, className)}>
      {onToggle ? (
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={done}
          aria-label={done ? "Tandai belum selesai" : "Tandai selesai"}
          className="-m-2 flex size-8 shrink-0 items-center justify-center rounded-full"
        >
          <StatusRing done={done} />
        </button>
      ) : (
        <StatusRing done={done} />
      )}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-bold",
            done ? "text-[var(--color-text-secondary)] line-through" : "text-[var(--color-text)]"
          )}
        >
          {title}
        </p>
        {meta && <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-[var(--color-text-secondary)]">{meta}</div>}
      </div>
      {trailing}
    </div>
  );
}
