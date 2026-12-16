import type { BannerSize } from "@/lib/api/promotions";

const COLUMNS: Record<BannerSize, number> = {
  FULL: 12,
  TWO_THIRDS: 8,
  HALF: 6,
  THIRD: 4,
  QUARTER: 3,
};

/** Rows the 12-column grid cannot fill, so the admin sees the hole before visitors do. */
export function layoutGaps(sizes: BannerSize[]): Array<{ row: number; empty: number }> {
  const rows: number[] = [];
  for (const size of sizes) {
    const last = rows.length - 1;
    if (last >= 0 && rows[last] + COLUMNS[size] <= 12) rows[last] += COLUMNS[size];
    else rows.push(COLUMNS[size]);
  }
  return rows
    .map((used, index) => ({ row: index + 1, empty: 12 - used }))
    .filter(({ empty }) => empty > 0);
}

/** Moves one item to where another one is. */
export function moveTo<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
