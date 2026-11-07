"use client";

import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";
// Pure helper lives in a server-safe module so the blog index (RSC) can use it.
import { paginationItems } from "./pagination-items";

export { paginationItems };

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
