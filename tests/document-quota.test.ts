import assert from "node:assert/strict";
import { assertDocumentQuota, DOCUMENT_QUOTA_BYTES, getDocumentQuota } from "../src/lib/document-quota";

assert.equal(getDocumentQuota("FREE"), DOCUMENT_QUOTA_BYTES.FREE);
assert.equal(getDocumentQuota("PENDING_PRO"), DOCUMENT_QUOTA_BYTES.FREE);
assert.equal(getDocumentQuota("PRO"), DOCUMENT_QUOTA_BYTES.PRO);
assert.doesNotThrow(() => assertDocumentQuota(DOCUMENT_QUOTA_BYTES.FREE - 10, 10, "FREE"));
assert.throws(() => assertDocumentQuota(DOCUMENT_QUOTA_BYTES.FREE - 10, 11, "FREE"), /Kuota dokumen Dasar/);
assert.doesNotThrow(() => assertDocumentQuota(DOCUMENT_QUOTA_BYTES.FREE, 1, "PRO"));
assert.throws(() => assertDocumentQuota(0, -1, "PRO"), /Kuota dokumen Pro/);
