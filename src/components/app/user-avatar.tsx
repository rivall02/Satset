"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/lib/actions";

/** Inisial pengguna dalam lingkaran mint. Membuka Pengaturan, tempat profil dikelola. */
export function UserAvatar() {
  const [name, setName] = useState("");

  useEffect(() => {
    getUserProfile()
      .then((p) => setName(p?.name ?? ""))
      .catch(() => {});
  }, []);

  const words = name.trim().split(/\s+/).filter(Boolean);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "").slice(0, 2)).toUpperCase();

  return (
    <Link
      href="/app/settings"
      aria-label="Buka profil"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-mint)] text-base font-bold text-[var(--color-navy)]"
    >
      {initials}
    </Link>
  );
}
