// UK-style date helpers for the prototype. The demo "today" is fixed so the
// seeded deadlines read consistently regardless of when the demo is shown.
export const DEMO_TODAY = new Date("2026-06-15T09:00:00");

const longFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
});

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

export function formatLong(iso: string): string {
  return longFmt.format(new Date(iso));
}

export function formatShort(iso: string): string {
  return shortFmt.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return timeFmt.format(new Date(iso));
}

export function daysUntil(iso: string): number {
  const due = new Date(iso);
  const ms = due.getTime() - DEMO_TODAY.getTime();
  return Math.round(ms / 86_400_000);
}

export function dueLabel(iso: string): string {
  const d = daysUntil(iso);
  if (d < 0) return `${Math.abs(d)} days overdue`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `in ${d} days`;
}
