"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { BottomSheet } from "@/components/ui/dialog";
import { isMenuItemActive, menuItems } from "./nav-items";

export function MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <BottomSheet open={open} onClose={onClose} title="Semua Menu">
      <ul className="grid grid-cols-3 gap-3">
        {menuItems.map(({ label, href, icon: Icon }) => {
          const active = isMenuItemActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[88px] flex-col items-center justify-center gap-2 rounded-[18px] border px-2 text-center text-xs font-semibold",
                  active
                    ? "border-transparent bg-[var(--color-green)] text-[var(--color-navy)]"
                    : "border-line bg-[var(--color-bg)] text-[var(--color-text)]"
                )}
              >
                <Icon />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
