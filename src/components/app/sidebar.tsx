"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretLeft, Command, MagnifyingGlass } from "@phosphor-icons/react";
import { SatsetMark } from "@/components/brand/logo";
import { BottomNav } from "./bottom-nav";
import { menuItems } from "./nav-items";
import { TopBar } from "./top-bar";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <TopBar />
      <BottomNav />

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.25, ease: [0.2, 1, 0.2, 1] }}
        className="fixed left-0 top-0 bottom-0 z-30 hidden flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] md:flex"
      >
        <div className="flex h-[var(--topbar-height)] items-center justify-between px-4">
          <Link href="/app" className="flex items-center gap-2.5 overflow-hidden" aria-label="Satset, ke Beranda">
            <SatsetMark size={32} />
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="overflow-hidden whitespace-nowrap text-xl font-medium lowercase text-[var(--color-text)]"
                >
                  satset
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Lebarkan menu samping" : "Ciutkan menu samping"}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] transition-colors"
          >
            <CaretLeft
              size={14}
              className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <div className="px-3 mb-3">
          <button
            className={`group flex w-full items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs text-[var(--color-text-muted)] transition-all hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-primary)]/30 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            {collapsed ? (
              <Command size={16} className="group-hover:text-[var(--color-primary-text)] transition-colors" />
            ) : (
              <>
                <MagnifyingGlass size={16} className="group-hover:text-[var(--color-primary-text)] transition-colors" />
                <span className="flex-1 text-left group-hover:text-[var(--color-text)] transition-colors">
                  Cari cepat...
                </span>
                <kbd className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-text-muted)] shadow-sm">
                  ⌘K
                </kbd>
              </>
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 overflow-y-auto overflow-x-hidden pb-6 scrollbar-hide">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                aria-label={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-h-11 items-center gap-3 rounded-full px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  collapsed ? "justify-center" : ""
                } ${
                  active
                    ? "text-[var(--color-navy)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="desktop-active-nav"
                    className="absolute inset-0 rounded-full bg-[var(--color-green)]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}

                <Icon
                  size={19}
                  weight={active ? "fill" : "bold"}
                  className="relative z-10 shrink-0"
                />

                <AnimatePresence initial={false}>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      className="relative z-10 whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>
      </motion.aside>
    </>
  );
}
