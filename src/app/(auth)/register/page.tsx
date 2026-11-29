"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerUser } from "@/lib/actions";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form";
import { IconArrowRight, IconGoogleLogo } from "@/components/ui/icons";

export default function RegisterPage() {
  const [errorMessage, formAction, isPending] = useActionState(
    async (prevState: string | undefined, formData: FormData) => {
      const result = await registerUser(formData);
      if (result !== "Success") {
        return result;
      }
      return undefined;
    },
    undefined
  );
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignUp = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/app" });
    } catch (err: any) {
      toast.error(err.message || "Gagal mendaftar dengan akun Google.");
      setIsGoogleLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="type-headline mb-3 text-[var(--color-text)]">Buat Akun Baru</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Mulai atur kehidupan akademik dan semester perkuliahanmu sekarang.
        </p>
      </div>

      <form className="space-y-5" action={formAction}>
        <div>
          <label htmlFor="name" className="block text-xs font-semibold mb-2 text-[var(--color-text)]">
            Nama Lengkap
          </label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Ahmad Fauzi"
            className={controlClass}
            required
          />
        </div>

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
          <label htmlFor="password" className="block text-xs font-semibold mb-2 text-[var(--color-text)]">
            Password (Minimal 8 Karakter)
          </label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Minimal 8 karakter kuat"
            minLength={8}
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
          {isPending ? "Mendaftarkan Akun..." : "Daftar Akun"}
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
        onClick={handleGoogleSignUp}
        disabled={isGoogleLoading}
        className={buttonClass("secondary", "md", "mt-6 w-full")}
      >
        <IconGoogleLogo size="1em" className="text-lg text-[var(--color-primary-text)]" />
        {isGoogleLoading ? "Menghubungkan ke Google..." : "Daftar dengan Akun Google"}
      </button>

      <p className="mt-8 text-center text-xs text-[var(--color-text-muted)]">
        Sudah memiliki akun?{" "}
        <Link href="/login" className="font-semibold text-[var(--color-link)] hover:underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
