import assert from "node:assert/strict";
import { cleanupStoredDocuments } from "../src/lib/document-cleanup";

export async function testDocumentCleanup() {
  const deleted: string[] = [];
  const result = await cleanupStoredDocuments("owner-1", [
    { id: "drive-doc", storageKey: "gdrive:file-1", fileUrl: null },
    { id: "failed-doc", storageKey: "local-1.pdf", fileUrl: null },
    { id: "next-doc", storageKey: "local-2.pdf", fileUrl: null },
    { id: "classroom-link", storageKey: null, fileUrl: "https://classroom.google.com/item" },
  ], {
    drive: async (userId, fileId) => { deleted.push(`${userId}:${fileId}`); },
    storage: async (key) => {
      if (key === "local-1.pdf") throw new Error("storage unavailable");
      deleted.push(key);
    },
  });

  assert.equal(result.failed, 1, "Partial storage failure is reported");
  assert.deepEqual(deleted, ["owner-1:file-1", "local-2.pdf"], "Other files are still cleaned up");
  console.log("Document cleanup tests passed");
}
