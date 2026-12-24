/** Pure helpers of the notification UI (no React, no imports) — checked by scripts/check-notification-helpers.mts. */

export const NOTIFICATION_CATEGORIES = [
  "rental",
  "contract",
  "billing",
  "meter",
  "checkout",
  "incident",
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

export type InboxTab = "action" | "unread" | "all";

/**
 * Query of a tab: "Needs you" = unread notices asking for action (a read one has been seen and leaves the tab,
 * until DESIGN Hướng C brings "done"); "Unread" = every unread notice; "All" = everything.
 */
export function inboxParams(input: {
  tab: InboxTab;
  locale: "vi" | "en";
  pageSize: number;
  category?: NotificationGroup | null;
}) {
  return {
    pageSize: input.pageSize,
    locale: input.locale,
    ...(input.tab === "action" ? { level: "action" as const } : {}),
    ...(input.tab !== "all" ? { unread_only: "true" as const } : {}),
    ...(input.category ? { category: input.category } : {}),
  };
}
