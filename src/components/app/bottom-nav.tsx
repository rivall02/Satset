"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { bottomTabs, tabFallbackPaths } from "./nav-items";

/** Pill mengambang 64 px, 16 px dari bawah. Hanya di mobile. */
export function BottomNav() {
  const pathname = usePathname();
  const current = tabFallbackPaths.includes(pathname) ? "/app" : pathname.startsWith("/app/settings") ? "/app/settings" : pathname;
  return (
    <nav
      aria-label="Navigasi utama"
      className="pointer-events-none fixed inset-x-6 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 md:hidden [body:has([data-note-editor=true])_&]:hidden"
    >
      <ul className="pointer-events-auto mx-auto flex h-16 max-w-md items-center gap-1 rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)]">
        {bottomTabs.map(({ label, href, icon: Icon }) => {
          const active = current === href;
          return (
            <li key={href} className="h-full flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-0.5 rounded-full text-xs font-semibold leading-tight transition-colors",
                  active
                    ? "bg-[var(--color-green)] text-[var(--color-navy)]"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                )}
              >
                <Icon size={20} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
