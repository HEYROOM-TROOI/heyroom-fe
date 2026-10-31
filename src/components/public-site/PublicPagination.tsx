"use client";

import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Page items with ellipsis: always shows first and last page, the current
 * page with its two neighbours, and "…" where a gap was collapsed.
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

export function PublicPagination({
  page,
  pageCount,
  onChange,
  label,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  label: string;
}) {
  const t = useTranslations("public.pagination");
  if (pageCount <= 1) return null;
  const buttonClass =
    "inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70] disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <nav
      aria-label={label}
      className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 pt-6"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={buttonClass}
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> {t("prev")}
      </button>
      {paginationItems(page, pageCount).map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className="inline-flex size-10 items-center justify-center text-sm text-slate-500"
          >
            …
          </span>
        ) : item === page ? (
          <span
            key={item}
            aria-current="page"
            className="inline-flex size-10 items-center justify-center rounded-full bg-[#123b70] text-sm font-semibold text-white"
          >
            {item}
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-label={t("pageAria", { page: item })}
            className="inline-flex size-10 items-center justify-center rounded-full border border-transparent text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-[#123b70]"
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
        className={buttonClass}
      >
        {t("next")} <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
