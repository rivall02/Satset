"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { BottomSheet } from "@/components/ui/dialog";
import { menuItems } from "./nav-items";

export function MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <BottomSheet open={open} onClose={onClose} title="Semua Menu">
      <ul className="grid grid-cols-3 gap-3">
        {menuItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-20 flex-col items-center justify-center gap-2 rounded-[18px] border px-2 text-center text-xs font-semibold",
                  active
                    ? "border-[var(--color-green)] bg-[var(--color-green)] text-[var(--color-navy)]"
                    : "border-[var(--color-line)] bg-[var(--color-bg)] text-[var(--color-text)]"
                )}
              >
                <Icon size={24} weight={active ? "fill" : "bold"} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
