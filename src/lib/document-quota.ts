export const DOCUMENT_QUOTA_BYTES = {
  FREE: 50 * 1024 * 1024,
  PRO: 500 * 1024 * 1024,
} as const;

export function getDocumentQuota(plan: string): number {
  return plan === "PRO" ? DOCUMENT_QUOTA_BYTES.PRO : DOCUMENT_QUOTA_BYTES.FREE;
}

export function assertDocumentQuota(usedBytes: number, newBytes: number, plan: string): void {
  const quota = getDocumentQuota(plan);
  if (newBytes < 0 || usedBytes < 0 || newBytes > quota - usedBytes) {
    throw new Error(`Kuota dokumen ${plan === "PRO" ? "Pro" : "Dasar"} (${quota / 1024 / 1024} MB) terlampaui. Hapus dokumen lama atau ajukan Pro.`);
  }
}
