"use client";

import Link from "next/link";
import { useState } from "react";
import { SatsetLogo } from "@/components/brand/logo";
import { NotificationBell } from "@/components/app/notification-bell";
import { IconSquaresFour } from "@/components/ui/icons";
import { MenuSheet } from "./menu-sheet";
import { UserAvatar } from "./user-avatar";

/** Bilah atas mobile: logo, semua menu, notifikasi, avatar. Ikut tergulir bersama halaman. */
export function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <header className="absolute inset-x-0 top-[calc(12px+env(safe-area-inset-top))] z-30 flex h-11 items-center justify-between px-6 md:hidden">
        <Link href="/app" aria-label="Satset, ke Beranda">
          <SatsetLogo size={36} className="text-[var(--color-text)]" wordmarkClassName="text-2xl" />
        </Link>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Buka semua menu"
            aria-haspopup="dialog"
            className="flex size-11 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
          >
            <IconSquaresFour />
          </button>
          <NotificationBell isMobileInline={true} />
          <UserAvatar />
        </div>
      </header>
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
