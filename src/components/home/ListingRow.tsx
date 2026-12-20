"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { PublicListingCard } from "@/components/public-site/PublicListingCard";
import { useFavoriteStatusBatches } from "@/lib/api/favorites";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

/** Cards on screen at once on desktop; a row asks for two screens' worth of listings. */
export const ROW_SCREEN = 4;
export const ROW_SIZE = ROW_SCREEN * 2;

/** Seconds between automatic steps to the next card. */
const AUTOPLAY_MS = 6000;

// Desktop: four cards, four gaps and a 6.5rem peek of the fifth card fill the row exactly.
const CARD = "w-[78%] shrink-0 snap-start sm:w-[44%]";
const CARD_WITH_PEEK = "lg:w-[calc((100%-6.5rem-5rem)/4)]";
const CARD_ALONE = "lg:w-[calc((100%-3.75rem)/4)]";

/**
 * Listings in an endless strip: four on screen, the fifth softly blurred at the edge so people know
 * to swipe. Every few seconds it moves on by one card. The list is drawn three times and the scroll
 * position is quietly moved back into the middle copy whenever it settles, so it never runs out.
 * The strip stops moving while hovered, focused, off screen, just after a swipe, or for reduced motion.
 */
export function ListingRow({
  listings,
  loading,
  fetching,
  label,
  distanceOf,
}: {
  listings: PublicProperty[];
  loading: boolean;
  fetching?: boolean;
  label: string;
  distanceOf?: (listing: PublicProperty) => string | null;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const pausedRef = useRef(false);
  const visibleRef = useRef(false);
  const touchedAtRef = useRef(0);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const favorites = useFavoriteStatusBatches(
    listings.length ? [listings.map((listing) => listing.listing_id)] : [],
    isHydrated && isAuthenticated,
  );
  const saved = new Set(
    favorites.filter((flag) => flag.is_favorite).map((flag) => flag.listing_id),
  );
  const loops = !loading && listings.length > ROW_SCREEN;

  /** Left edge of copy `copy` (0, 1, 2) and the distance from one card to the next. */
  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return null;
    const items = list.children as HTMLCollectionOf<HTMLElement>;
    const count = listings.length;
    if (items.length < count * 3) return null;
    const pad = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
    const start = (copy: number) => items[copy * count].offsetLeft - pad;
    return {
      start,
      segment: start(1) - start(0),
      step: items[1].offsetLeft - items[0].offsetLeft,
    };
  }, [listings.length]);

  /** Keeps the scroll position inside the middle copy, where both directions have room. */
  const recentre = useCallback(() => {
    const list = listRef.current;
    const size = measure();
    if (!list || !size) return;
    if (list.scrollLeft < size.start(1) - 1) list.scrollLeft += size.segment;
    else if (list.scrollLeft >= size.start(2) - 1) list.scrollLeft -= size.segment;
  }, [measure]);

  useLayoutEffect(() => {
    const list = listRef.current;
    const size = measure();
    if (loops && list && size) list.scrollLeft = size.start(1);
  }, [loops, measure, listings]);

  useEffect(() => {
    const list = listRef.current;
    if (!loops || !list) return;
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    observer.observe(list);
    const timer = window.setInterval(() => {
      const size = measure();
      if (
        !size ||
        pausedRef.current ||
        !visibleRef.current ||
        document.hidden ||
        Date.now() - touchedAtRef.current < AUTOPLAY_MS ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      list.scrollBy({ left: size.step, behavior: "smooth" });
    }, AUTOPLAY_MS);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [loops, measure]);

  const settleTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  const card = (listing: PublicProperty, copy: number) => {
    const distance = distanceOf?.(listing);
    const clone = copy !== 1;
    return (
      <li
        key={`${copy}-${listing.listing_id}`}
        // Copies on either side exist only for the loop: hidden from screen readers and the Tab key.
        aria-hidden={clone || undefined}
        inert={clone || undefined}
        className={cn("relative", CARD, loops ? CARD_WITH_PEEK : CARD_ALONE)}
      >
        <PublicListingCard listing={listing} saved={saved.has(listing.listing_id)} />
        {distance && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#123b70] shadow-sm">
            {distance}
          </span>
        )}
      </li>
    );
  };

  return (
    <div
      className="relative mt-5"
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
      onFocus={() => (pausedRef.current = true)}
      onBlur={() => (pausedRef.current = false)}
    >
      <ul
        ref={listRef}
        aria-label={label}
        aria-busy={loading || fetching}
        onPointerDown={() => (touchedAtRef.current = Date.now())}
        onWheel={() => (touchedAtRef.current = Date.now())}
        onScroll={() => {
          if (!loops) return;
          window.clearTimeout(settleTimer.current);
          settleTimer.current = window.setTimeout(recentre, 140);
        }}
        className={cn(
          "relative -mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-5 overflow-x-auto px-5 transition-opacity sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden",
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
          : loops
            ? [0, 1, 2].flatMap((copy) => listings.map((listing) => card(listing, copy)))
            : listings.map((listing) => card(listing, 1))}
      </ul>

      {loops && (
        // Soft blur over the peeking fifth card; clicks and swipes go through to the strip.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-26 bg-gradient-to-r from-white/0 via-white/35 to-white/80 [mask-image:linear-gradient(90deg,transparent,#000_35%)] backdrop-blur-[3px] lg:block"
        />
      )}
    </div>
  );
}
