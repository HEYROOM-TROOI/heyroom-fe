"use client";

import * as React from "react";

/**
 * Copies the column titles onto the cells, so that below `md` the stylesheet can show each row as
 * a card with "title: value" lines (see `[data-cards]` in globals.css). From `md` up nothing changes.
 */
function labelCells(table: HTMLTableElement) {
  const titles = Array.from(table.tHead?.rows[table.tHead.rows.length - 1]?.cells ?? []).map(
    (cell) => cell.textContent?.trim() ?? "",
  );
  for (const row of Array.from(table.rows)) {
    if (row.parentElement === table.tHead) continue;
    const cells = Array.from(row.cells);
    const total = cells.some((cell) => cell.colSpan > 1);
    cells.forEach((cell, index) => {
      const last = index === cells.length - 1;
      const pressable = cell.querySelectorAll("a, button").length;
      const text = cell.textContent?.trim();
      const blank = !text && !cell.querySelector("a, button, img, input");
      const kind =
        cell.colSpan > 1
          ? "wide"
          : blank
            ? "blank"
            : index === 0
              ? "title"
              : last && (pressable || !titles[index])
                ? pressable === 1 && !text
                  ? "corner"
                  : "actions"
                : "field";
      cell.dataset.cell = kind;
      // Next to a merged cell ("Total") the column title says nothing.
      if (kind === "field" && !total) cell.dataset.label = titles[index] ?? "";
      else delete cell.dataset.label;
    });
  }
}

export function CardTable(props: React.ComponentProps<"table">) {
  const ref = React.useRef<HTMLTableElement>(null);
  React.useEffect(() => {
    const table = ref.current;
    if (!table) return;
    const label = () => labelCells(table);
    label();
    const observer = new MutationObserver(label);
    observer.observe(table, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  return <table ref={ref} data-cards="" {...props} />;
}
