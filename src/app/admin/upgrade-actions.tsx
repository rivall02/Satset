"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { decideProUpgrade } from "@/lib/actions";

export function UpgradeActions({ userId }: { userId: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function decide(approve: boolean) {
    setBusy(true);
    try {
      await decideProUpgrade(userId, approve);
      toast.success(approve ? "Paket Pro diaktifkan." : "Permintaan ditolak.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Permintaan gagal diproses.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="flex gap-2">
    <Button disabled={busy} onClick={() => decide(true)}>Aktifkan Pro</Button>
    <Button disabled={busy} onClick={() => decide(false)}>Tolak</Button>
  </div>;
}
