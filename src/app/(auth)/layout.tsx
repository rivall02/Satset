import { ReactNode } from "react";
import Link from "next/link";
import { SatsetLogo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col md:flex-row">
      {/* Left Panel: Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" aria-label="Satset" className="mb-12 inline-flex">
            <SatsetLogo size={40} className="text-[var(--color-text)]" wordmarkClassName="text-2xl" />
          </Link>
          
          {children}
        </div>
      </div>

      {/* Right Panel: Branding (Hidden on mobile) */}
      <div className="hidden md:flex flex-1 bg-[var(--color-navy)] text-[var(--color-cloud)] [--color-grid-line:color-mix(in_srgb,var(--color-cloud)_5%,transparent)] bg-grid relative p-12 lg:p-20 flex-col justify-center">
        
        <div className="relative z-10">
          <h2 className="type-display mb-6 !text-5xl lg:!text-7xl">
            Tugas dan jadwal, <span className="text-[var(--color-green)]">beres satset.</span>
          </h2>
          <p className="text-lg text-[var(--color-cloud)]/80 max-w-md">
            Catatan, tugas, jadwal, dan mata kuliah dalam satu tempat.
          </p>
        </div>
      </div>
    </div>
  );
}
