import assert from "node:assert/strict";
import { classroomDueAt, classroomTaskId } from "../src/lib/classroom-tasks";

assert.notEqual(classroomTaskId("user", "course-a", "work"), classroomTaskId("user", "course-b", "work"));
assert.equal(classroomTaskId("user", "course-a", "work"), classroomTaskId("user", "course-a", "work"));

assert.equal(classroomDueAt({}), null);
assert.equal(
  classroomDueAt({ dueDate: { year: 2026, month: 12, day: 15 }, dueTime: { hours: 14, minutes: 30 } })?.toISOString(),
  "2026-12-15T14:30:00.000Z",
  "Classroom due time is UTC and includes the hour",
);
assert.equal(
  classroomDueAt({ dueDate: { year: 2026, month: 12, day: 15 } })?.toISOString(),
  "2026-12-15T23:59:00.000Z",
  "Date-only coursework is due at 23:59 UTC",
);

console.log("Classroom due date tests passed");
