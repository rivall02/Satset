"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { authenticate } from "@/lib/actions";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";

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
    <div className="flex flex-col gap-6">
      <h1 className="type-display text-[44px] [text-wrap:wrap] xl:text-[64px]">Selamat Datang Lagi</h1>
      <p className="t-body text-text-secondary">Masuk untuk lanjut ke tugas, jadwal, dan catatanmu.</p>
      <form className="flex w-full max-w-[420px] flex-col gap-4" action={formAction}>
        <Input label="Email" name="email" type="email" placeholder="nama@kampus.ac.id" autoComplete="email" className="min-h-12 text-[15px]" required />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          className="min-h-12 text-[15px]"
          required
        />
        <button type="button" onClick={handleForgotPassword} className="t-label self-end text-link hover:underline">Lupa password?</button>
        {errorMessage && (
          <p role="alert" className="t-label rounded-[12px] border border-error p-3 text-error">{errorMessage}</p>
        )}
        <Button type="submit" loading={isPending}>{isPending ? "Memproses..." : "Masuk ke Akun"}</Button>
        <div className="t-label flex items-center gap-3 text-text-secondary">
          <span aria-hidden="true" className="h-px flex-1 bg-line lg:invisible" />
          ATAU
          <span aria-hidden="true" className="h-px flex-1 bg-line lg:invisible" />
        </div>
        <Button variant="secondary" loading={isGoogleLoading} onClick={handleGoogleSignIn}>
          {isGoogleLoading ? "Menghubungkan ke Google..." : "Lanjutkan dengan Google"}
        </Button>
        <p className="t-body mt-2 text-center text-text-secondary lg:mt-0">
          Belum punya akun?{" "}
          <Link href="/register" className="t-title text-link hover:underline">Daftar</Link>
        </p>
      </form>
    </div>
  );
}
