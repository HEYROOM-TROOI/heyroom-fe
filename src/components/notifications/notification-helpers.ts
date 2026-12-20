/** Pure helpers of the notification UI (no React, no imports) — checked by scripts/check-notification-helpers.mts. */

export const NOTIFICATION_CATEGORIES = [
  "rental",
  "contract",
  "billing",
  "meter",
  "checkout",
  "account",
  "platform",
] as const;
export type NotificationGroup = (typeof NOTIFICATION_CATEGORIES)[number];

/** Unknown or missing groups (campaigns, rows from before the catalog) show as HeyRoom. */
export function categoryOf(value: string | null | undefined): NotificationGroup {
  return (NOTIFICATION_CATEGORIES as readonly string[]).includes(value ?? "")
    ? (value as NotificationGroup)
    : "platform";
}

/** Internal routes only; the target page re-checks access. */
export function safeDeepLink(link: string | null | undefined): string | null {
  return link && link.startsWith("/") && !link.startsWith("//") ? link : null;
}

export type DayBucket = "today" | "yesterday" | "earlier";

/** Calendar day of `iso` relative to `now`, in the reader's time zone. */
export function dayBucket(iso: string, now: Date = new Date()): DayBucket {
  const time = new Date(iso).getTime();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (time >= start) return "today";
  if (time >= start - 86_400_000) return "yesterday";
  return "earlier";
}

/** Newest-first rows split into Today / Yesterday / Earlier, empty days left out. */
export function groupByDay<T extends { created_at: string }>(
  rows: T[],
  now: Date = new Date(),
): Array<{ day: DayBucket; rows: T[] }> {
  const groups: Array<{ day: DayBucket; rows: T[] }> = [];
  for (const row of rows) {
    const day = dayBucket(row.created_at, now);
    const last = groups[groups.length - 1];
    if (last?.day === day) last.rows.push(row);
    else groups.push({ day, rows: [row] });
  }
  return groups;
}
