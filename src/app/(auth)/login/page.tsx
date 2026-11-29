"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { authenticate } from "@/lib/actions";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form";
import { IconArrowRight, IconGoogleLogo } from "@/components/ui/icons";

export default function LoginPage() {
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined
  );
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/app" });
    } catch (err: any) {
      toast.error(err.message || "Gagal masuk dengan akun Google.");
      setIsGoogleLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    toast.info("Fitur reset password mandiri via email sedang dalam konfigurasi SMTP. Silakan hubungi admin kampus kalau kamu lupa password.");
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="type-headline mb-3 text-[var(--color-text)]">Selamat Datang</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Masuk untuk lanjut ke tugas, jadwal, dan catatanmu.
        </p>
      </div>

      <form className="space-y-5" action={formAction}>
        <div>
          <label htmlFor="email" className="block text-xs font-semibold mb-2 text-[var(--color-text)]">
            Alamat Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="mahasiswa@universitas.ac.id"
            className={controlClass}
            required
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="password" className="block text-xs font-semibold text-[var(--color-text)]">
              Password
            </label>
            <button
              onClick={handleForgotPassword}
              className="text-xs font-medium text-[var(--color-link)] hover:underline"
            >
              Lupa password?
            </button>
          </div>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="••••••••"
            className={controlClass}
            required
          />
        </div>

        {errorMessage && (
          <p role="alert" className="rounded-[12px] border border-[var(--color-error)] p-3 text-xs font-semibold text-[var(--color-error)]">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className={buttonClass("primary", "md", "group w-full")}
        >
          {isPending ? "Memproses..." : "Masuk ke Akun"}
          {!isPending && <IconArrowRight size="1em" className="group-hover:translate-x-1 transition-transform" />}
        </button>
      </form>

      <div className="mt-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[var(--color-border)]" />
        <span className="text-xs text-[var(--color-text-muted)] font-medium">ATAU</span>
        <div className="h-px flex-1 bg-[var(--color-border)]" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isGoogleLoading}
        className={buttonClass("secondary", "md", "mt-6 w-full")}
      >
        <IconGoogleLogo size="1em" className="text-lg text-[var(--color-primary-text)]" />
        {isGoogleLoading ? "Menghubungkan ke Google..." : "Lanjutkan dengan Google"}
      </button>

      <p className="mt-8 text-center text-xs text-[var(--color-text-muted)]">
        Belum memiliki akun?{" "}
        <Link href="/register" className="font-semibold text-[var(--color-link)] hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
