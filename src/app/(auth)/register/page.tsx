"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { registerUser } from "@/lib/actions";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";

export default function RegisterPage() {
  const router = useRouter();
  const [errorMessage, formAction, isPending] = useActionState(
    async (prevState: string | undefined, formData: FormData) => {
      const result = await registerUser(formData);
      if (result !== "Success") {
        return result;
      }
      router.replace("/app");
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
    <div className="flex flex-col gap-6">
      <h1 className="type-display text-[44px] [text-wrap:wrap] xl:text-[64px]">Buat Akun Baru</h1>
      <p className="t-body text-text-secondary">Satu akun untuk tugas, jadwal, catatan, dan mata kuliahmu.</p>
      <form className="flex w-full max-w-[420px] flex-col gap-4" action={formAction}>
        <Input label="Nama lengkap" name="name" placeholder="Nama lengkap" autoComplete="name" className="min-h-12 text-[15px]" required />
        <Input label="Email" name="email" type="email" placeholder="nama@kampus.ac.id" autoComplete="email" className="min-h-12 text-[15px]" required />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          className="min-h-12 text-[15px]"
          minLength={8}
          hint="Minimal 8 karakter"
          required
        />
        {errorMessage && (
          <p role="alert" className="t-label rounded-[12px] border border-error p-3 text-error">{errorMessage}</p>
        )}
        <Button type="submit" loading={isPending}>{isPending ? "Mendaftar..." : "Daftar Akun"}</Button>
        <div className="t-label flex items-center gap-3 text-text-secondary">
          <span aria-hidden="true" className="h-px flex-1 bg-line lg:invisible" />
          ATAU
          <span aria-hidden="true" className="h-px flex-1 bg-line lg:invisible" />
        </div>
        <Button variant="secondary" loading={isGoogleLoading} onClick={handleGoogleSignUp}>
          {isGoogleLoading ? "Menghubungkan ke Google..." : "Daftar dengan Akun Google"}
        </Button>
        <p className="t-body mt-2 text-center text-text-secondary lg:mt-0">
          Sudah punya akun?{" "}
          <Link href="/login" className="t-title text-link hover:underline">Masuk</Link>
        </p>
      </form>
    </div>
  );
}
