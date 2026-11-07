/**
 * Page items with ellipsis: always shows first and last page, the current
 * page with its two neighbours, and "…" where a gap was collapsed.
 *
 * Pure helper kept OUTSIDE any "use client" module so Server Components
 * (the blog index) can call it during SSR — a client-file function invoked
 * from the server throws "Attempted to call paginationItems() from the
 * server" (surfaced when the blog grew past one page, EDITORIAL-47).
 */
export function paginationItems(page: number, pageCount: number): Array<number | "ellipsis"> {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  const wanted = new Set<number>([1, pageCount, page - 1, page, page + 1]);
  const pages = [...wanted]
    .filter((item) => item >= 1 && item <= pageCount)
    .sort((a, b) => a - b);
  const items: Array<number | "ellipsis"> = [];
  let previous = 0;
  for (const item of pages) {
    if (item - previous > 1) items.push("ellipsis");
    items.push(item);
    previous = item;
  }
  return items;
}
