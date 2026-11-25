"use client";

import { useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { LoaderCircle, Map as MapIcon, Search } from "lucide-react";
import { ListingMap } from "@/app/[locale]/find-room/ListingMap";
import { ListingMapPreview } from "./ListingMapPreview";
import { listingKindFilters } from "./listing-kinds";
import { FindRoomFilters, type Filters } from "./FindRoomFilters";
import { PublicListingCard } from "@/components/public-site/PublicListingCard";
import { useFavoriteStatusBatches } from "@/lib/api/favorites";
import { useAuthStore } from "@/lib/stores";
import {
  useInfinitePublicListings,
  usePublicListingsForMap,
  type PublicListingFilters,
  type PublicPropertyPage,
} from "@/lib/api/public-marketplace";

const EMPTY_FILTERS: Filters = {
  q: "",
  kind: "",
  city: "",
  ward: "",
  minPrice: "",
  maxPrice: "",
  minArea: "",
  maxArea: "",
};

const PREVIEW_MEDIA = "(min-width: 100rem)";
function subscribeToWideLayout(onChange: () => void) {
  const media = window.matchMedia(PREVIEW_MEDIA);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function toApiFilters(filters: Filters): PublicListingFilters {
  return {
    ...(filters.q.trim() ? { q: filters.q.trim() } : {}),
    ...(filters.city.trim() ? { city: filters.city.trim() } : {}),
    ...(filters.ward.trim() ? { ward: filters.ward.trim() } : {}),
    ...listingKindFilters(filters.kind),
    ...(filters.minPrice ? { min_rent: Number(filters.minPrice) } : {}),
    ...(filters.maxPrice ? { max_rent: Number(filters.maxPrice) } : {}),
    ...(filters.minArea ? { min_area: Number(filters.minArea) } : {}),
    ...(filters.maxArea ? { max_area: Number(filters.maxArea) } : {}),
  };
}

function syncUrl(nextFilters: Filters) {
  const params = new URLSearchParams();
  if (nextFilters.q.trim()) params.set("q", nextFilters.q.trim());
  if (nextFilters.kind) params.set("kind", nextFilters.kind);
  if (nextFilters.city.trim()) params.set("city", nextFilters.city.trim());
  if (nextFilters.ward.trim()) params.set("ward", nextFilters.ward.trim());
  if (nextFilters.minPrice) params.set("minPrice", nextFilters.minPrice);
  if (nextFilters.maxPrice) params.set("maxPrice", nextFilters.maxPrice);
  if (nextFilters.minArea) params.set("minArea", nextFilters.minArea);
  if (nextFilters.maxArea) params.set("maxArea", nextFilters.maxArea);
  const query = params.toString();
  // Keep the filter controls mounted while React Query refreshes the results.
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}`,
  );
}

export function FindRoomResults({
  initialFilters,
  initialListings,
}: {
  initialFilters: Filters;
  initialListings?: PublicPropertyPage;
}) {
  const t = useTranslations("public.findRoom");
  const [filters, setFilters] = useState(initialFilters);
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [mapOpen, setMapOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [highlightedListingId, setHighlightedListingId] = useState<string | null>(null);
  const wideLayout = useSyncExternalStore(
    subscribeToWideLayout,
    () => window.matchMedia(PREVIEW_MEDIA).matches,
    () => false,
  );
  const showPreview = wideLayout && !mapOpen;

  useEffect(() => {
    if (mapOpen) document.getElementById("find-room-map")?.scrollIntoView({ block: "start" });
  }, [mapOpen]);
  const apiFilters = useMemo(() => toApiFilters(filters), [filters]);
  const listingsQuery = useInfinitePublicListings(
    apiFilters,
    filters === initialFilters ? initialListings : undefined,
  );
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchNextPageError,
    isPlaceholderData,
  } = listingsQuery;
  const listings = useMemo(() => {
    const byId = new Map<string, PublicPropertyPage["rows"][number]>();
    for (const page of data?.pages ?? []) {
      for (const listing of page.rows) {
        if (!byId.has(listing.listing_id)) byId.set(listing.listing_id, listing);
      }
    }
    return [...byId.values()];
  }, [data]);
  const result = data?.pages.at(-1);
  const nextBatch = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = nextBatch.current;
    if (
      !target ||
      !hasNextPage ||
      isFetching ||
      isFetchNextPageError ||
      isPlaceholderData ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void fetchNextPage({ cancelRefetch: false });
      },
      { rootMargin: "0px 0px 160px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetching, isFetchNextPageError, isPlaceholderData]);

  const mapListingsQuery = usePublicListingsForMap(apiFilters, mapOpen);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const favoriteFlags = useFavoriteStatusBatches(
    data?.pages.map((page) => page.rows.map((listing) => listing.listing_id)) ?? [],
    isHydrated && isAuthenticated,
  );
  const savedIds = useMemo(
    () =>
      new Set(favoriteFlags.filter((flag) => flag.is_favorite).map((flag) => flag.listing_id)),
    [favoriteFlags],
  );
  const applyFilters = useCallback((nextFilters: Filters) => {
    setHighlightedListingId(null);
    setFilters(nextFilters);
    syncUrl(nextFilters);
  }, []);

  useEffect(() => {
    const next = { ...draftFilters, q: draftFilters.q.trim() };
    const changed = (key: keyof Filters) => next[key] !== filters[key];
    if (!Object.keys(next).some((key) => changed(key as keyof Filters))) return;

    const delay =
      changed("q") ||
      changed("minPrice") ||
      changed("maxPrice") ||
      changed("minArea") ||
      changed("maxArea")
        ? 350
        : 0;
    const timer = window.setTimeout(() => applyFilters(next), delay);
    return () => window.clearTimeout(timer);
  }, [draftFilters, filters, applyFilters]);

  return (
    <>
      {mapOpen && (
        <ListingMap
          listings={mapListingsQuery.data?.data?.rows ?? []}
          highlightedListingId={highlightedListingId}
          isLoading={mapListingsQuery.isPending}
          isError={mapListingsQuery.isError}
          onRetry={() => void mapListingsQuery.refetch()}
          onClose={() => setMapOpen(false)}
        />
      )}

      <div
        className={`mx-auto grid max-w-[83.75rem] gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8 lg:px-10 lg:py-9 ${previewOpen && !mapOpen ? "min-[100rem]:max-w-none min-[100rem]:grid-cols-[18rem_clamp(55rem,calc(100vw-45rem),58.75rem)_minmax(0,1fr)] min-[100rem]:px-6" : ""}`}
      >
        <FindRoomFilters
          draftFilters={draftFilters}
          setDraftFilters={setDraftFilters}
          onReset={() => {
            setDraftFilters(EMPTY_FILTERS);
            applyFilters(EMPTY_FILTERS);
          }}
        />
        <section className="min-w-0">
          <form
            role="search"
            aria-label={t("keywordLabel")}
            onSubmit={(event) => {
              event.preventDefault();
              applyFilters({ ...draftFilters, q: draftFilters.q.trim() });
            }}
            className="mb-5 flex min-h-14 w-full items-center gap-2 rounded-xl border border-[#e8e2d8] bg-white p-1.5 pl-3.5 shadow-sm focus-within:border-[#123b70] focus-within:ring-2 focus-within:ring-[#123b70]/15 sm:gap-3 sm:pl-4"
          >
            <Search className="size-5 shrink-0 text-[#123b70]" aria-hidden="true" />
            <input
              type="search"
              aria-label={t("keywordLabel")}
              value={draftFilters.q}
              onChange={(event) =>
                setDraftFilters((current) => ({ ...current, q: event.target.value }))
              }
              placeholder={t("keywordPlaceholder")}
              maxLength={120}
              className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500 sm:text-base"
            />
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-lg bg-[#123b70] px-3 text-sm font-semibold text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:px-4"
            >
              {t("keywordSubmit")}
            </button>
          </form>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#123b70] sm:text-3xl">
                {t("resultsTitle")}
              </h1>
              {(!listingsQuery.isError || listings.length > 0) && (
                <p className="mt-1 text-sm text-slate-600" aria-live="polite">
                  {isFetching && !listingsQuery.isFetchingNextPage
                    ? t("updatingResults")
                    : t("resultsCount", { count: result?.count ?? 0 })}
                </p>
              )}
            </div>
            {!showPreview && (
              <button
                type="button"
                aria-expanded={mapOpen}
                aria-controls="find-room-map"
                onClick={() => setMapOpen((open) => !open)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#123b70] px-4 py-2.5 text-sm font-semibold text-[#123b70] transition hover:bg-white"
              >
                <MapIcon className="size-4" /> {mapOpen ? t("hideMap") : t("showMap")}
              </button>
            )}
          </div>

          {listingsQuery.isLoading ? (
            <div
              className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3"
              aria-label={t("loadingListingsAria")}
              aria-busy="true"
            >
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="h-72 animate-pulse rounded-xl bg-slate-200/70" />
              ))}
            </div>
          ) : listingsQuery.isError && !listings.length ? (
            <div
              role="alert"
              className="border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
            >
              {t("loadError")}
              <button
                type="button"
                onClick={() => void listingsQuery.refetch()}
                className="ml-2 font-semibold underline underline-offset-4"
              >
                {t("retry")}
              </button>
            </div>
          ) : listings.length ? (
            <>
              <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((listing) => (
                  <PublicListingCard
                    key={listing.listing_id}
                    listing={listing}
                    saved={savedIds.has(listing.listing_id)}
                    onHoverChange={
                      showPreview || mapOpen
                        ? (id) => {
                            if (id) setHighlightedListingId(id);
                          }
                        : undefined
                    }
                  />
                ))}
              </div>
              {!isPlaceholderData && (hasNextPage || isFetchNextPageError) && (
                <div
                  ref={nextBatch}
                  className="mt-8 flex min-h-16 flex-col items-center justify-center gap-2 text-center"
                >
                  {listingsQuery.isFetchingNextPage ? (
                    <p
                      role="status"
                      className="inline-flex items-center gap-2 text-sm text-slate-600"
                    >
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                      {t("loadingMore")}
                    </p>
                  ) : (
                    <>
                      {isFetchNextPageError && (
                        <p role="status" className="text-sm text-slate-600">
                          {t("loadMoreError")}
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={isFetching}
                        onClick={() => void fetchNextPage({ cancelRefetch: false })}
                        className="min-h-11 rounded-full border border-slate-300 px-4 text-sm font-semibold text-[#123b70] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
                      >
                        {t(isFetchNextPageError ? "retry" : "loadMore")}
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="border border-dashed border-slate-300 bg-[#fbfaf7] px-6 py-14 text-center">
              <Search className="mx-auto size-7 text-slate-400" />
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {t("noResultsTitle")}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
                {t("noResultsHint")}
              </p>
            </div>
          )}
        </section>
        {showPreview && (
          <ListingMapPreview
            open={previewOpen}
            onToggle={() => setPreviewOpen((current) => !current)}
            listings={listings}
            focusedId={highlightedListingId}
            onFocusListing={setHighlightedListingId}
            onExpand={() => setMapOpen(true)}
          />
        )}
      </div>
    </>
  );
}
