"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { PublicListingCard } from "@/components/public-site/PublicListingCard";
import { Link } from "@/i18n/navigation";
import { useFavoriteStatusBatches } from "@/lib/api/favorites";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

/** Cards on screen at once on desktop; a row holds two such screens, then "see all". */
export const ROW_SCREEN = 4;
export const ROW_SIZE = ROW_SCREEN * 2;

// Desktop: four cards, four gaps and a 6.5rem strip fill the row exactly, and the strip is as wide as the
// "see all" tile. So the second screen starts right at card five and ends right after that tile.
const CARD = "w-[78%] shrink-0 snap-start sm:w-[44%]";
const CARD_WITH_STRIP = "lg:w-[calc((100%-6.5rem-5rem)/4)]";
const CARD_ALONE = "lg:w-[calc((100%-3.75rem)/4)]";

/** Four listings with the next ones blurred at the edge; one click brings them in, then "see all" leaves. */
export function ListingRow({
  listings,
  loading,
  fetching,
  seeAllHref,
  label,
  distanceOf,
}: {
  listings: PublicProperty[];
  loading: boolean;
  fetching?: boolean;
  seeAllHref: string;
  label: string;
  distanceOf?: (listing: PublicProperty) => string | null;
}) {
  const t = useTranslations("public.homeListings");
  const listRef = useRef<HTMLUListElement>(null);
  const [moved, setMoved] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const favorites = useFavoriteStatusBatches(
    listings.length ? [listings.map((listing) => listing.listing_id)] : [],
    isHydrated && isAuthenticated,
  );
  const saved = new Set(
    favorites.filter((flag) => flag.is_favorite).map((flag) => flag.listing_id),
  );
  const hidden = listings.length - ROW_SCREEN;
  const hasMore = !loading && hidden > 0;

  const slide = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: direction === 1 ? list.scrollWidth : 0,
      behavior: calm ? "auto" : "smooth",
    });
  };

  return (
    <div className="relative mt-5">
      <ul
        ref={listRef}
        aria-label={label}
        aria-busy={loading || fetching}
        onScroll={(event) => setMoved(event.currentTarget.scrollLeft > 40)}
        className={cn(
          "-mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-5 overflow-x-auto px-5 transition-opacity sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden",
          fetching && !loading && "opacity-55",
        )}
      >
        {loading
          ? Array.from({ length: ROW_SCREEN }, (_, index) => (
              <li key={index} className={cn(CARD, CARD_ALONE, "animate-pulse")}>
                <div className="aspect-[12/10] rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-2/5 rounded bg-slate-200" />
                <div className="mt-3 h-5 w-4/5 rounded bg-slate-200" />
                <div className="mt-3 h-6 w-1/2 rounded bg-slate-200" />
              </li>
            ))
          : listings.map((listing) => {
              const distance = distanceOf?.(listing);
              return (
                <li
                  key={listing.listing_id}
                  className={cn("relative", CARD, hasMore ? CARD_WITH_STRIP : CARD_ALONE)}
                >
                  <PublicListingCard listing={listing} saved={saved.has(listing.listing_id)} />
                  {distance && (
                    <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#123b70] shadow-sm">
                      {distance}
                    </span>
                  )}
                </li>
              );
            })}
        {hasMore && (
          <li className="w-26 shrink-0 snap-end">
            <Link
              href={seeAllHref}
              className="group flex aspect-[104/250] max-h-full w-full flex-col items-center justify-center gap-3 rounded-xl bg-[#eef4fb] px-2 text-center text-sm font-semibold text-[#123b70] transition-colors hover:bg-[#dce9f7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <span className="grid size-11 place-items-center rounded-full bg-[#123b70] text-white">
                <ArrowRight className="size-5" aria-hidden="true" />
              </span>
              {t("seeAllTile")}
            </Link>
          </li>
        )}
      </ul>

      {hasMore && !moved && (
        <button
          type="button"
          onClick={() => slide(1)}
          aria-label={t("showMoreAria", { count: hidden, name: label })}
          className="group absolute inset-y-0 right-0 hidden w-26 flex-col items-center pt-[8%] text-sm font-semibold text-[#123b70] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70] lg:flex"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 right-0 -left-5 bg-gradient-to-r from-white/0 via-white/45 to-white/90 [mask-image:linear-gradient(90deg,transparent,#000_30%)] backdrop-blur-[5px]"
          />
          <span className="relative grid size-12 place-items-center rounded-full border border-slate-200 bg-white shadow-lg transition-colors group-hover:bg-[#123b70] group-hover:text-white">
            <ChevronRight className="size-6" aria-hidden="true" />
          </span>
          <span className="relative mt-2 rounded-full bg-white/90 px-2 py-0.5">
            {t("showMore", { count: hidden })}
          </span>
        </button>
      )}
      {hasMore && moved && (
        <button
          type="button"
          onClick={() => slide(-1)}
          aria-label={t("showPreviousAria", { name: label })}
          className="absolute top-0 -left-5 mt-[8%] hidden size-12 place-items-center rounded-full border border-slate-200 bg-white text-[#123b70] shadow-lg transition-colors hover:bg-[#123b70] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] lg:grid"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
