"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "./cn";
import { IconX } from "./icons";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
};

/* <dialog> bawaan: fokus terkunci, Escape menutup, latar tidak bisa diklik. */
function BaseDialog({ open, onClose, title, children, className, placement }: DialogProps & { placement: "center" | "bottom" }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        "max-h-[85dvh] overflow-hidden border border-[var(--color-line)] bg-[var(--color-surface)] p-0 text-[var(--color-text)] backdrop:bg-[var(--color-scrim)]",
        placement === "center"
          ? "satset-pop m-auto w-[calc(100%-2rem)] max-w-md rounded-[22px]"
          : "satset-sheet mx-auto mb-0 mt-auto w-full max-w-full rounded-t-[28px] shadow-[var(--shadow-lg)] sm:max-w-lg",
        className
      )}
    >
      {open && (
        <div className={cn("flex max-h-[85dvh] flex-col gap-4", placement === "center" ? "p-5" : "px-6 pt-3 pb-[calc(32px+env(safe-area-inset-bottom))]")}>
          {placement === "bottom" && (
            <span aria-hidden="true" className="mx-auto h-[5px] w-11 shrink-0 rounded-full bg-[var(--color-text-secondary)]" />
          )}
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="type-headline">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
            >
              <IconX />
            </button>
          </div>
          <div className="min-h-0 overflow-y-auto">{children}</div>
        </div>
      )}
    </dialog>
  );
}

export function Modal(props: DialogProps) {
  return <BaseDialog {...props} placement="center" />;
}

export function BottomSheet(props: DialogProps) {
  return <BaseDialog {...props} placement="bottom" />;
}
