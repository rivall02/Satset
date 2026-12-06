export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE_LABEL = "10 MB";

export function validateDocumentSize(size: number) {
  if (size > MAX_DOCUMENT_SIZE_BYTES) {
    throw new Error(`File terlalu besar. Maksimal ${MAX_DOCUMENT_SIZE_LABEL}.`);
  }
}
