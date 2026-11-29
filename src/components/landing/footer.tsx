import Link from "next/link";
import { SatsetLogo } from "@/components/brand/logo";

const links = [
  { label: "Fitur", href: "#features" },
  { label: "AI", href: "#ai" },
  { label: "Tentang", href: "#about" },
];

export function LandingFooter() {
  return (
    <footer className="flex flex-col gap-6 border-t border-line pt-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Link href="/" aria-label="Satset" className="inline-flex w-fit self-start">
          <SatsetLogo size={36} wordmarkClassName="text-2xl" />
        </Link>
        <nav aria-label="Tautan kaki halaman">
          <p className="t-title mb-2">Produk</p>
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}><a href={link.href} className="t-body text-text-secondary hover:text-link">{link.label}</a></li>
            ))}
          </ul>
        </nav>
      </div>
      <nav aria-label="Dokumen legal" className="flex flex-wrap gap-x-6 gap-y-1">
        <Link href="/privacy" className="t-body inline-flex min-h-11 items-center text-link underline underline-offset-4">Kebijakan Privasi</Link>
        <Link href="/terms" className="t-body inline-flex min-h-11 items-center text-link underline underline-offset-4">Ketentuan Layanan</Link>
      </nav>
      <p className="t-label text-text-secondary">&copy; {new Date().getFullYear()} Satset. Hak cipta dilindungi.</p>
    </footer>
  );
}
