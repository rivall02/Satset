import { hasTimeOverlap } from "./conflict";

export const AUTO_STUDY_TITLE = "Sesi Belajar Mandiri (AI Scheduled)";

const candidateSlots = [
  { startTime: "19:00", endTime: "21:00" },
  { startTime: "21:00", endTime: "22:30" },
  { startTime: "16:00", endTime: "18:00" },
  { startTime: "08:00", endTime: "10:00" },
];

export function chooseAutoStudySlot(events: Array<{ startTime: string | null; endTime: string | null }>) {
  return candidateSlots.find((slot) => !events.some((event) =>
    event.startTime && event.endTime &&
    hasTimeOverlap(event.startTime, event.endTime, slot.startTime, slot.endTime)
  )) ?? null;
}
