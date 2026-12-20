import { strict as assert } from "node:assert";
import { formatClock, formatDateTime } from "../src/lib/date-format";

assert.equal(formatClock("00:05", "12h"), "12.05 AM");
assert.equal(formatClock("13:30", "12h"), "1.30 PM");
assert.equal(formatClock("13:30", "24h"), "13.30");
assert.equal(formatClock("25:99", "12h"), "25:99");
assert.notEqual(formatDateTime("2026-12-20T16:00:00Z", "24h", "Asia/Jakarta"), formatDateTime("2026-12-20T16:00:00Z", "24h", "Asia/Jayapura"));
console.log("Time preference formatting tests passed");
