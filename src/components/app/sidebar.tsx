"use client";

import { useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SatsetMark } from "@/components/brand/logo";
import { cn } from "@/components/ui/cn";
import { IconMagnifyingGlass, IconSidebarSimple } from "@/components/ui/icons";
import { BottomNav } from "./bottom-nav";
import { OPEN_COMMAND_CENTER_EVENT } from "./command-center";
import { isMenuItemActive, menuItems } from "./nav-items";
import { TopBar } from "./top-bar";

const tabletViewport = "(768px <= width < 1024px)";

function subscribeToTablet(callback: () => void) {
  const media = window.matchMedia(tabletViewport);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function Sidebar() {
  const pathname = usePathname();
  const isTablet = useSyncExternalStore(subscribeToTablet, () => window.matchMedia(tabletViewport).matches, () => false);
  const [manualCollapse, setManualCollapse] = useState<boolean>();
  const collapsed = manualCollapse ?? isTablet;

  return (
    <>
      <TopBar />
      <BottomNav />

      <aside
        data-collapsed={collapsed}
        className={cn(
          "fixed bottom-0 left-0 top-0 z-30 hidden flex-col gap-2 bg-[var(--color-surface)] py-4 md:flex",
          collapsed ? "items-center px-3.5" : "px-4",
          collapsed ? "w-[var(--sidebar-collapsed)]" : "w-[var(--sidebar-width)]"
        )}
      >
        <div className={cn("flex min-h-14 items-center", collapsed ? "flex-col gap-2" : "justify-between pl-2 pr-1")}>
          <Link href="/app" className="flex items-center gap-2.5" aria-label="Satset, ke Beranda">
            <SatsetMark size={36} />
            {!collapsed && (
              <span className="text-2xl font-medium lowercase leading-none text-[var(--color-text)]">satset</span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setManualCollapse(!collapsed)}
            aria-label={collapsed ? "Lebarkan menu samping" : "Ciutkan menu samping"}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
          >
            <IconSidebarSimple />
          </button>
        </div>

        <button
          type="button"
          aria-label="Cari cepat"
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_CENTER_EVENT))}
          className={cn(
            "flex h-11 shrink-0 items-center gap-2 text-[var(--color-text)]",
            collapsed ? "w-11 justify-center rounded-full" : "rounded-[12px] border border-[var(--color-text-secondary)] bg-[var(--color-bg)] pl-3 pr-2"
          )}
        >
          <IconMagnifyingGlass size={18} />
          {!collapsed && (
            <>
              <span className="flex-1 text-left text-[15px] font-medium text-[var(--color-text-secondary)]">
                Cari cepat...
              </span>
              <kbd className="rounded-[6px] bg-[var(--color-surface)] px-1.5 py-[3px] font-sans text-xs font-semibold text-[var(--color-text-secondary)]">
                Ctrl K
              </kbd>
            </>
          )}
        </button>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden pt-2" aria-label="Menu">
          {menuItems.map(({ label, href, icon: Icon }) => {
            const active = isMenuItemActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                aria-label={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-11 shrink-0 items-center gap-3 rounded-full text-[15px] font-semibold transition-colors",
                  collapsed ? "w-11 justify-center" : "px-3.5",
                  active ? "text-[var(--color-navy)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-active-nav"
                    className="absolute inset-0 rounded-full bg-[var(--color-green)]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon size={20} className="relative z-10 shrink-0" />
                {!collapsed && <span className="relative z-10 whitespace-nowrap">{label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
