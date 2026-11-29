import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { IconCheck, IconFlag, IconFlagFill, IconTrash } from "./icons";

const timeTones = {
  blue: "bg-[var(--color-blue)] text-[var(--color-cloud)]",
  green: "bg-[var(--color-green)] text-[var(--color-navy)]",
  mint: "bg-[var(--color-mint)] text-[var(--color-navy)]",
};
export type TimeTone = keyof typeof timeTones;

export const rowCard = "rounded-[18px] border border-[var(--color-line)] bg-[var(--color-surface)]";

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
    <div className={cn(rowCard, "flex items-center gap-3 p-3", className)}>
      <span
        className={cn(
          "flex h-12 w-[72px] shrink-0 items-center justify-center rounded-[12px] text-base font-bold tabular-nums",
          timeTones[tone]
        )}
      >
        {time}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-bold leading-[1.3] text-[var(--color-text)]">{title}</p>
        {detail && <p className="mt-0.5 truncate text-xs font-semibold text-[var(--color-text-secondary)]">{detail}</p>}
      </div>
      {done !== undefined && (
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success-text)]">
          {done && "Selesai."}
          <span
            aria-hidden="true"
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
              done
                ? "border-[var(--color-green)] bg-[var(--color-green)] text-[var(--color-navy)]"
                : "border-[var(--color-text-secondary)]"
            )}
          >
            {done && <IconCheck size={10} />}
          </span>
        </span>
      )}
    </div>
  );
}

/** Kotak centang 24 px bersudut 8, area sentuh 44 px */
export function TaskCheckbox({ done, onToggle, href }: { done: boolean; onToggle?: () => void; href?: string }) {
  const box = (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 items-center justify-center rounded-[8px] border-2",
        done
          ? "border-[var(--color-green)] bg-[var(--color-green)] text-[var(--color-navy)]"
          : "border-[var(--color-text-secondary)]"
      )}
    >
      {done && <IconCheck size={16} />}
    </span>
  );
  if (href) {
    return (
      <Link href={href} aria-label="Tandai selesai di halaman Tugas" className="-m-2.5 flex size-11 shrink-0 items-start justify-center p-2.5 pt-3">
        {box}
      </Link>
    );
  }
  if (!onToggle) return <span className="flex w-6 shrink-0 pt-0.5">{box}</span>;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      aria-label={done ? "Tandai belum selesai" : "Tandai selesai"}
      className="-m-2.5 flex size-11 shrink-0 items-start justify-center p-2.5 pt-3"
    >
      {box}
    </button>
  );
}

/** Penanda prioritas: Tinggi terisi, Sedang bergaris, Rendah polos */
export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string; className: string }> = {
    HIGH: { label: "Tinggi", className: "bg-[var(--color-text)] text-[var(--color-bg)]" },
    MEDIUM: { label: "Sedang", className: "border border-[var(--color-text)] text-[var(--color-text)]" },
    LOW: { label: "Rendah", className: "text-[var(--color-text-secondary)]" },
  };
  const p = map[priority] ?? map.MEDIUM;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full py-1 pl-2 pr-2.5 text-xs font-semibold leading-tight", p.className)}>
      {priority === "HIGH" ? <IconFlagFill size={14} /> : <IconFlag size={14} />}
      {p.label}
    </span>
  );
}

export function TaskRow({
  title,
  meta,
  badges,
  action,
  onDelete,
  deleteHref,
  toggleHref,
  trailing,
  done = false,
  onToggle,
  className,
}: {
  title: string;
  meta?: ReactNode;
  badges?: ReactNode;
  /** Tombol utama baris, misalnya "Kerjakan" */
  action?: ReactNode;
  onDelete?: () => void;
  /** Pengganti onDelete bila aksi dilakukan di halaman lain */
  deleteHref?: string;
  toggleHref?: string;
  trailing?: ReactNode;
  done?: boolean;
  onToggle?: () => void;
  className?: string;
}) {
  return (
    <div className={cn(rowCard, "flex gap-3 p-3.5", className)}>
      <TaskCheckbox done={done} onToggle={onToggle} href={toggleHref} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p
          className={cn(
            "line-clamp-2 break-words text-base font-bold leading-[1.3]",
            done ? "text-[var(--color-text-secondary)] line-through" : "text-[var(--color-text)]"
          )}
        >
          {title}
        </p>
        {meta && <div className="text-xs font-semibold text-[var(--color-text-secondary)]">{meta}</div>}
        {badges && <div className="flex flex-wrap items-center gap-3">{badges}</div>}
        {(action || onDelete || deleteHref) && (
          <div className="flex items-center justify-between gap-2">
            <div>{action}</div>
            {deleteHref && (
              <Link href={deleteHref} aria-label={`Hapus ${title} di halaman Tugas`} className="flex size-11 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]">
                <IconTrash />
              </Link>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label={`Hapus tugas ${title}`}
                className="flex size-11 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
              >
                <IconTrash />
              </button>
            )}
          </div>
        )}
      </div>
      {trailing}
    </div>
  );
}
