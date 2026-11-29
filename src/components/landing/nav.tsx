"use client";

import { useState } from "react";
import Link from "next/link";
import { SatsetLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { BottomSheet } from "@/components/ui/dialog";
import { IconCaretRight, IconSquaresFour } from "@/components/ui/icons";

const navLinks = [
  { label: "Fitur", href: "#features" },
  { label: "AI", href: "#ai" },
  { label: "Tentang", href: "#about" },
];

export function LandingNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header>
      <nav aria-label="Navigasi Satset" className="flex items-center justify-between">
        <Link href="/" aria-label="Satset" className="inline-flex">
          <SatsetLogo size={36} wordmarkClassName="text-2xl" />
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="t-title hover:text-link">{link.label}</a>
          ))}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost">Masuk</ButtonLink>
          <ButtonLink href="/register">Mulai Gratis</ButtonLink>
        </div>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full hover:bg-surface md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Buka menu"
          aria-haspopup="dialog"
          aria-expanded={mobileOpen}
        >
          <IconSquaresFour size={24} aria-hidden="true" />
        </button>
      </nav>
      <BottomSheet title="Menu" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <div className="flex flex-col">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="t-title flex min-h-[52px] items-center justify-between border-b border-line">
              {item.label}<IconCaretRight size={18} aria-hidden="true" />
            </a>
          ))}
          <div className="mt-5 flex flex-col gap-2">
            <ButtonLink href="/register">Mulai Gratis</ButtonLink>
            <ButtonLink href="/login" variant="secondary">Masuk</ButtonLink>
          </div>
        </div>
      </BottomSheet>
    </header>
  );
}
