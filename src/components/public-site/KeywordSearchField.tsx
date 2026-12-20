"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Building2, LoaderCircle, MapPin, Search } from "lucide-react";
import type { SearchableSelectOption } from "@/components/ui/searchable-select";
import { useRouter } from "@/i18n/navigation";
import { listPublicListings } from "@/lib/api/public-marketplace";
import { useDebounce } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** Accent-insensitive, one character in → one character out, so match positions map back. */
function fold(text: string) {
  return Array.from(text, (char) =>
    char
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .charAt(0),
  ).join("");
}

/** Bolds the part of `text` the visitor has typed so far. */
function Highlight({ text, query }: { text: string; query: string }) {
  const at = query ? fold(text).indexOf(fold(query)) : -1;
  if (at < 0) return <>{text}</>;
  const end = at + query.length;
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent font-bold text-[#123b70]">{text.slice(at, end)}</mark>
      {text.slice(end)}
    </>
  );
}

type Suggestion = {
  id: string;
  group: "area" | "listing" | "search";
  label: string;
  detail?: string;
  run: () => void;
};

/**
 * Free-text field of the home search ("q"). As the visitor types it suggests matching areas
 * (from the same list as the location picker) and matching listings, with the typed part in bold.
 * Enter on a highlighted suggestion follows it; otherwise the form submits with `q`.
 */
export function KeywordSearchField({
  value,
  onValueChange,
  locations,
  onPickLocation,
  onSearch,
}: {
  value: string;
  onValueChange: (value: string) => void;
  locations: SearchableSelectOption[];
  onPickLocation: (value: string) => void;
  onSearch: () => void;
}) {
  const t = useTranslations("public.homeSearch");
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = value.trim();
  const debounced = useDebounce(query, 250);

  const listingsQuery = useQuery({
    queryKey: ["home-keyword-suggestions", debounced],
    queryFn: ({ signal }) => listPublicListings({ q: debounced, pageSize: 5 }, signal),
    enabled: open && debounced.length >= 2,
    staleTime: 60_000,
  });

  const suggestions = useMemo<Suggestion[]>(() => {
    if (!query) return [];
    const needle = fold(query);
    const seen = new Set<string>();
    const areas = locations
      .filter(({ value: area, label }) => {
        if (seen.has(area) || !fold(`${label} ${area}`).includes(needle)) return false;
        seen.add(area);
        return true;
      })
      .slice(0, 4)
      .map<Suggestion>(({ value: area, label, description }) => ({
        id: `area-${area}`,
        group: "area",
        label,
        detail: typeof description === "string" ? description : undefined,
        run: () => onPickLocation(area),
      }));
    const listings = (
      debounced === query ? (listingsQuery.data?.data?.rows ?? []) : []
    ).map<Suggestion>((listing) => ({
      id: `listing-${listing.slug}`,
      group: "listing",
      label: listing.title,
      detail: [listing.ward, listing.district, listing.city].filter(Boolean).join(", "),
      run: () => router.push(`/find-room/listing/${encodeURIComponent(listing.slug)}`),
    }));
    return [
      ...areas,
      ...listings,
      {
        id: "search",
        group: "search",
        label: t("suggestSearchFor", { q: query }),
        run: onSearch,
      },
    ];
  }, [query, debounced, locations, listingsQuery.data, onPickLocation, onSearch, router, t]);

  const showList = open && suggestions.length > 0;
  const loading = listingsQuery.isFetching || (query.length >= 2 && debounced !== query);

  const choose = (suggestion: Suggestion) => {
    setOpen(false);
    setActive(-1);
    suggestion.run();
  };

  const groupTitle: Record<Suggestion["group"], string | null> = {
    area: t("suggestAreas"),
    listing: t("suggestListings"),
    search: null,
  };
  const icon: Record<Suggestion["group"], ReactNode> = {
    area: <MapPin className="size-4 shrink-0 text-[#e88022]" aria-hidden="true" />,
    listing: <Building2 className="size-4 shrink-0 text-[#123b70]" aria-hidden="true" />,
    search: <Search className="size-4 shrink-0 text-slate-500" aria-hidden="true" />,
  };

  return (
    <div className="relative min-w-0 flex-1">
      <input
        type="search"
        name="q"
        role="combobox"
        aria-label={t("keywordLabel")}
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        enterKeyHint="search"
        value={value}
        placeholder={t("keywordPlaceholder")}
        onChange={(event) => {
          onValueChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            setActive(-1);
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (!suggestions.length) return;
            event.preventDefault();
            setOpen(true);
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive((current) => (current + step + suggestions.length) % suggestions.length);
          } else if (event.key === "Enter" && showList && active >= 0) {
            event.preventDefault();
            choose(suggestions[active]);
          }
        }}
        className="h-6 w-full min-w-0 bg-transparent text-[15px] font-semibold text-slate-900 outline-none placeholder:font-medium placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
      />

      {showList && (
        <div
          id={listId}
          role="listbox"
          aria-label={t("keywordLabel")}
          // Keep focus in the input so a click does not close the list before it lands.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full left-0 z-50 mt-4 w-[min(30rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 text-left shadow-xl"
        >
          {suggestions.map((suggestion, index) => {
            const title = groupTitle[suggestion.group];
            const firstOfGroup =
              index === 0 || suggestions[index - 1].group !== suggestion.group;
            return (
              <div key={suggestion.id}>
                {firstOfGroup && title && (
                  <p className="flex items-center gap-2 px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    {title}
                    {suggestion.group === "listing" && loading && (
                      <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
                    )}
                  </p>
                )}
                {suggestion.group === "search" && index > 0 && (
                  <div className="mx-3 my-1 h-px bg-slate-100" />
                )}
                <div
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(suggestion)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2",
                    index === active && "bg-slate-100",
                  )}
                >
                  {icon[suggestion.group]}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-slate-800">
                      {suggestion.group === "search" ? (
                        suggestion.label
                      ) : (
                        <Highlight text={suggestion.label} query={query} />
                      )}
                    </span>
                    {suggestion.detail && (
                      <span className="block truncate text-xs text-slate-500">
                        {suggestion.detail}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
