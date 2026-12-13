"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createStudySession, setActiveSession } from "@/lib/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { PageShell } from "@/components/ui/page-shell";

type SessionChoice = {
  id: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  isAllTime: boolean;
};

export default function SessionPicker({ sessions, activeSessionId }: { sessions: SessionChoice[]; activeSessionId: string | null }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function choose(id: string) {
    setPending(true);
    setError("");
    try {
      await setActiveSession(id);
      router.replace("/app");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal memilih sesi. Coba lagi.");
      setPending(false);
    }
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setPending(true);
    setError("");
    try {
      const session = await createStudySession({ name: name.trim() });
      await setActiveSession(session.id);
      router.replace("/app");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal membuat sesi. Coba lagi.");
      setPending(false);
    }
  }

  return (
    <PageShell title="Pilih Sesi" desc="Tugas, jadwal, dan catatan yang tampil mengikuti sesi yang kamu pilih." narrow>
      {error && <p role="alert" className="rounded-[12px] bg-[var(--color-error-bg)] p-3 text-sm text-[var(--color-error)]">{error}</p>}
      {sessions.length > 0 && (
        <section aria-label="Sesi tersedia" className="space-y-3">
          {sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              disabled={pending}
              onClick={() => choose(session.id)}
              aria-current={session.id === activeSessionId ? "true" : undefined}
              className="flex min-h-16 w-full items-center justify-between gap-4 rounded-[16px] border border-line bg-surface px-5 py-4 text-left text-text hover:bg-[var(--color-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-link)] disabled:opacity-50"
            >
              <span className="font-semibold">{session.name}</span>
              <span className="shrink-0 text-sm text-text-secondary">{session.id === activeSessionId ? "Aktif" : "Pilih sesi"}</span>
            </button>
          ))}
        </section>
      )}
      <form onSubmit={create} className="space-y-4 rounded-[18px] border border-line bg-surface p-5">
        <h2 className="t-title">{sessions.length ? "Buat sesi baru" : "Mulai dengan sesi pertama"}</h2>
        <Input label="Nama sesi" value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Semester Genap 2026" maxLength={200} required />
        <Button type="submit" loading={pending} disabled={!name.trim()}>Buat dan pilih sesi</Button>
      </form>
      {activeSessionId && <ButtonLink href="/app" variant="ghost" className="self-start">Kembali ke Beranda</ButtonLink>}
    </PageShell>
  );
}
