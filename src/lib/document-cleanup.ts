import { storageService } from "./storage";
import { logger } from "./logger";

export type StoredDocumentReference = {
  id: string;
  storageKey: string | null;
  fileUrl: string | null;
};

type Deleters = {
  drive: (userId: string, fileId: string) => Promise<void>;
  storage: (key: string) => Promise<void>;
};

export async function cleanupStoredDocuments(
  userId: string,
  documents: StoredDocumentReference[],
  deleters?: Deleters,
) {
  const services = deleters ?? {
    drive: async (ownerId: string, fileId: string) => {
      const { deleteFromUserDrive } = await import("./gdrive-storage");
      await deleteFromUserDrive(ownerId, fileId);
    },
    storage: (key: string) => storageService.deleteFile(key),
  };

  let failed = 0;
  for (const document of documents) {
    const key = document.storageKey;
    const legacyKey = document.fileUrl?.startsWith("/uploads/") ? document.fileUrl.slice("/uploads/".length) : null;
    if (!key && !legacyKey) continue;

    try {
      if (key?.startsWith("gdrive:")) {
        await services.drive(userId, key.slice("gdrive:".length));
      } else {
        await services.storage(document.fileUrl?.startsWith("https://") ? document.fileUrl : key ?? legacyKey!);
      }
    } catch (error) {
      failed++;
      logger.error("Document file cleanup failed after database deletion", error, {
        userId,
        documentId: document.id,
        storageKey: key ?? legacyKey,
      });
    }
  }
  return { failed };
}
