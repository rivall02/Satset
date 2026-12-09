import assert from "node:assert/strict";
import { chooseAutoStudySlot } from "../src/lib/scheduling/auto-study";

assert.deepEqual(chooseAutoStudySlot([]), { startTime: "19:00", endTime: "21:00" });
assert.deepEqual(
  chooseAutoStudySlot([{ startTime: "19:00", endTime: "21:00" }]),
  { startTime: "21:00", endTime: "22:30" },
  "A slot beginning as another ends is available",
);
assert.equal(chooseAutoStudySlot([
  { startTime: "18:30", endTime: "21:30" },
  { startTime: "21:30", endTime: "23:00" },
  { startTime: "15:30", endTime: "18:30" },
  { startTime: "07:30", endTime: "10:30" },
]), null, "A full calendar cannot produce an overlapping event");

console.log("Auto study slot tests passed");
