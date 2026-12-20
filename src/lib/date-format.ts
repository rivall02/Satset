export type TimeFormat = "12h" | "24h";

export function formatClock(value: string, format: TimeFormat): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return value;
  if (format === "24h") return `${match[1]}.${match[2]}`;
  const hour = Number(match[1]);
  return `${String(hour % 12 || 12)}.${match[2]} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatDateTime(value: string | Date, format: TimeFormat, timezone: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: timezone,
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: format === "12h",
  }).format(new Date(value));
}
