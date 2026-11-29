import Link from "next/link";
import { SatsetLogo } from "@/components/brand/logo";

const links = [
  { label: "Fitur", href: "#features" },
  { label: "AI", href: "#ai" },
  { label: "Tentang", href: "#about" },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-[var(--color-line)] bg-[var(--color-surface)] py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" aria-label="Satset" className="inline-flex">
              <SatsetLogo size={32} className="text-[var(--color-text)]" />
            </Link>
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Tugas dan jadwal, beres satset.</p>
          </div>
          <nav aria-label="Tautan kaki halaman">
            <ul className="flex flex-wrap gap-6">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-[var(--color-line)] pt-5 text-xs text-[var(--color-text-secondary)]">
          &copy; {new Date().getFullYear()} Satset. Hak cipta dilindungi.
        </p>
      </div>
    </footer>
  );
}
