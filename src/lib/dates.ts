/** EDIT ME: pickup dates customers can choose (YYYY-MM-DD). */
export const PICKUP_DATES = [
  "2026-06-27",
  "2026-07-25",
  "2026-11-08",
  "2026-11-15",
  "2026-11-22",
  "2026-12-22",
];

function parseIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function upcomingPickupDates(today = new Date()): Date[] {
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const parsed = PICKUP_DATES.map(parseIso).filter((d): d is Date => d !== null);
  const unique = [...new Map(parsed.map((d) => [d.toISOString().slice(0, 10), d])).values()];
  return unique
    .filter((d) => d.getTime() >= start)
    .sort((a, b) => a.getTime() - b.getTime());
}

export function formatPickupLong(d: Date): string {
  return d.toLocaleDateString("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Vancouver",
  });
}

export function formatPickupShort(d: Date): { day: string; date: string } {
  return {
    day: d.toLocaleDateString("en-CA", { weekday: "long", timeZone: "America/Vancouver" }),
    date: d.toLocaleDateString("en-CA", {
      month: "short",
      day: "numeric",
      timeZone: "America/Vancouver",
    }),
  };
}

export function isoDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}