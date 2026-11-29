"use client";

import { List } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { SatsetLogo } from "@/components/brand/logo";
import { NotificationBell } from "@/components/app/notification-bell";
import { MenuSheet } from "./menu-sheet";

/** Bilah atas mobile: logo, notifikasi, dan pembuka sembilan menu */
export function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-[var(--topbar-height)] items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-bg)] px-4 md:hidden">
        <Link href="/app" aria-label="Satset, ke Beranda">
          <SatsetLogo size={32} className="text-[var(--color-text)]" />
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell isMobileInline={true} />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Buka semua menu"
            aria-haspopup="dialog"
            className="flex size-10 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-text)]"
          >
            <List size={20} weight="bold" />
          </button>
        </div>
      </header>
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
