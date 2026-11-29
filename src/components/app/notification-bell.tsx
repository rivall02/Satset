"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { getNotifications, markNotificationsRead, generateTaskReminders } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { IconBell } from "@/components/ui/icons";

export function NotificationBell({ isMobileInline = false }: { isMobileInline?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  /* Hanya untuk tampilan: yang belum dibaca saat panel dibuka */
  const [fresh, setFresh] = useState<string[]>([]);

  useEffect(() => {
    generateTaskReminders().then(() => fetchNotifications());
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function fetchNotifications() {
    try {
      const data = await getNotifications();
      setNotifications(data || []);
    } catch {
      // Sesi belum ada / auth loading
    }
  }

  async function handleOpen() {
    setOpen(!open);
    if (!open) {
      setFresh(notifications.filter((n) => !n.read).map((n) => n.id));
      await markNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={isMobileInline ? "relative" : "relative"}>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={unreadCount > 0 ? `Lihat notifikasi, ${unreadCount} belum dibaca` : "Lihat notifikasi"}
        aria-expanded={open}
        className="relative flex size-11 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
      >
        <IconBell />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex size-[18px] items-center justify-center rounded-full bg-[var(--color-green)] text-xs font-semibold leading-none text-[var(--color-navy)]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-[var(--color-scrim)] md:bg-transparent"
            />
            <motion.section
              aria-label="Pemberitahuan"
              initial={reduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-6 top-[92px] z-50 flex max-h-[70dvh] flex-col gap-2.5 rounded-[22px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-left shadow-[var(--shadow-lg)] md:absolute md:inset-x-auto md:right-0 md:top-[52px] md:w-[360px]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="type-headline text-[var(--color-text)]">Pemberitahuan</h2>
                {fresh.length > 0 && (
                  <Button variant="ghost" onClick={() => setFresh([])}>
                    Tandai dibaca
                  </Button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-4 text-center text-[var(--color-text)]">
                  <IconBell />
                  <p className="text-base font-bold">Belum ada pemberitahuan.</p>
                  <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                    Pengingat tugas yang dekat tenggat muncul di sini.
                  </p>
                </div>
              ) : (
                <ul className="min-h-0 space-y-2.5 overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id} className="flex gap-3 rounded-[14px] px-3.5 py-3">
                      <span
                        aria-hidden="true"
                        className={cn("mt-1.5 size-2 shrink-0 rounded-full", fresh.includes(n.id) && "bg-[var(--color-green)]")}
                      />
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-base leading-[1.3] text-[var(--color-text)]",
                            fresh.includes(n.id) ? "font-bold" : "font-semibold text-[var(--color-text-secondary)]"
                          )}
                        >
                          {n.message}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[var(--color-text-secondary)]">
                          {fresh.includes(n.id) ? "Belum dibaca" : "Dibaca"} ·{" "}
                          {new Date(n.createdAt).toLocaleDateString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
