import { ReactNode } from "react";
import Link from "next/link";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col md:flex-row">
      {/* Left Panel: Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="flex items-center gap-2 mb-12">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] text-[var(--color-on-primary)] flex items-center justify-center">
              <Sparkle weight="fill" className="text-xl" />
            </div>
            <span className="font-bold text-xl tracking-tight">Satset</span>
          </Link>
          
          {children}
        </div>
      </div>

      {/* Right Panel: Branding (Hidden on mobile) */}
      <div className="hidden md:flex flex-1 bg-[var(--color-navy)] text-[var(--color-cloud)] bg-grid relative p-12 lg:p-20 flex-col justify-between">
        
        <div className="relative z-10">
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            Tugas dan jadwal, <br />
            <span className="text-[var(--color-green)]">beres satset.</span>
          </h2>
          <p className="text-lg text-[var(--color-cloud)]/80 max-w-md">
            Catatan, tugas, jadwal, dan mata kuliah dalam satu tempat.
          </p>
        </div>
      </div>
    </div>
  );
}
