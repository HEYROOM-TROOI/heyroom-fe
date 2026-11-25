import { Search } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";

/**
 * Zone 1 search — a plain GET form, so it works without any client-side
 * JavaScript. Submitting keeps the active category but always resets to page 1.
 */
export async function BlogSearchForm({
  activeCategory,
  currentQuery,
}: {
  activeCategory: string;
  currentQuery?: string;
}) {
  const t = await getTranslations("public.blog");
  const locale = await getLocale();
  return (
    <form
      action={`/${locale}/blog`}
      method="get"
      role="search"
      className="flex w-full max-w-md min-w-0 items-center gap-2"
    >
      {activeCategory ? <input type="hidden" name="category" value={activeCategory} /> : null}
      <label htmlFor="blog-search" className="sr-only">
        {t("searchLabel")}
      </label>
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="blog-search"
          type="search"
          name="q"
          defaultValue={currentQuery ?? ""}
          maxLength={120}
          placeholder={t("searchPlaceholder")}
          className="h-11 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        {t("searchSubmit")}
      </button>
    </form>
  );
}
