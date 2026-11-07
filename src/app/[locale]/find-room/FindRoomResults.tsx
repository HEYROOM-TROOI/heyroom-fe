"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Loader2, Map, Search, SlidersHorizontal } from "lucide-react";
import { ListingMap } from "@/app/[locale]/find-room/ListingMap";
import { PriceRangeFilter } from "@/app/[locale]/find-room/PriceRangeFilter";
import { PublicListingCard } from "@/components/public-site/PublicListingCard";
import { PublicPagination } from "@/components/public-site/PublicPagination";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Link, useRouter } from "@/i18n/navigation";
import { useAddressKitCommunes, useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { useFavoriteStatuses } from "@/lib/api/favorites";
import { useAuthStore } from "@/lib/stores";
import {
  usePublicListings,
  usePublicListingsForMap,
  type PublicListingFilters,
  type PublicPropertyPage,
  type PublicProperty,
} from "@/lib/api/public-marketplace";

type Filters = {
  q: string;
  kind: string;
  city: string;
  ward: string;
  minPrice: string;
  maxPrice: string;
};

const PAGE_SIZE = 12;

function toApiFilters(filters: Filters, page: number): PublicListingFilters {
  const propertyType: Record<string, PublicProperty["property_type"]> = {
    room: "DORM",
    studio: "MINI_APARTMENT",
    house: "HOUSE",
  };
  return {
    page,
    pageSize: PAGE_SIZE,
    ...(filters.q.trim() ? { q: filters.q.trim() } : {}),
    ...(filters.city.trim() ? { city: filters.city.trim() } : {}),
    ...(filters.ward.trim() ? { ward: filters.ward.trim() } : {}),
    ...(propertyType[filters.kind] ? { property_type: propertyType[filters.kind] } : {}),
    ...(filters.minPrice ? { min_rent: Number(filters.minPrice) } : {}),
    ...(filters.maxPrice ? { max_rent: Number(filters.maxPrice) } : {}),
  };
}

export function FindRoomResults({
  initialFilters,
  initialPage = 1,
  initialListings,
}: {
  initialFilters: Filters;
  initialPage?: number;
  initialListings?: PublicPropertyPage;
}) {
  const router = useRouter();
  const t = useTranslations("public.findRoom");
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(initialPage);
  const [mapOpen, setMapOpen] = useState(false);
  const [highlightedListingId, setHighlightedListingId] = useState<string | null>(null);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState("");
  const provincesQuery = useAddressKitProvinces();
  const apiFilters = useMemo(() => toApiFilters(filters, page), [filters, page]);
  const useInitialListings = filters === initialFilters && page === initialPage;
  const listingsQuery = usePublicListings(
    apiFilters,
    useInitialListings ? initialListings : undefined,
  );
  const result = listingsQuery.data?.data;
  const listings = result?.rows ?? [];
  const pageCount = Math.max(1, Math.ceil((result?.count ?? 0) / PAGE_SIZE));
  const mapListingsQuery = usePublicListingsForMap(apiFilters, mapOpen);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const favoriteStatuses = useFavoriteStatuses(
    listings.map((listing) => listing.listing_id),
    isHydrated && isAuthenticated,
  );
  const savedIds = useMemo(
    () =>
      new Set(
        (favoriteStatuses.data?.data?.favorites ?? [])
          .filter((flag) => flag.is_favorite)
          .map((flag) => flag.listing_id),
      ),
    [favoriteStatuses.data],
  );
  const provinceOptions = useMemo(
    () =>
      (provincesQuery.data ?? []).map((province) => ({
        value: province.code,
        label: province.name,
      })),
    [provincesQuery.data],
  );
  const matchingProvince = provincesQuery.data?.find((province) => {
    const city = draftFilters.city.trim().toLocaleLowerCase("vi-VN");
    const name = province.name
      .replace(/^(tỉnh|thành phố)\s+/i, "")
      .trim()
      .toLocaleLowerCase("vi-VN");
    return Boolean(city) && (city === name || name.includes(city) || city.includes(name));
  });
  const provinceCode = selectedProvinceCode || matchingProvince?.code || "";
  const selectedCityValue = provinceCode || draftFilters.city;
  const communesQuery = useAddressKitCommunes(provinceCode);
  const communeOptions = useMemo(
    () =>
      (communesQuery.data ?? []).map((commune) => ({
        value: commune.code,
        label: commune.name,
      })),
    [communesQuery.data],
  );
  const communeCode =
    communesQuery.data?.find((commune) => commune.name === draftFilters.ward)?.code ?? "";

  function syncUrl(nextFilters: Filters, nextPage = 1) {
    const params = new URLSearchParams();
    if (nextFilters.q.trim()) params.set("q", nextFilters.q.trim());
    if (nextFilters.kind) params.set("kind", nextFilters.kind);
    if (nextFilters.city.trim()) params.set("city", nextFilters.city.trim());
    if (nextFilters.ward.trim()) params.set("ward", nextFilters.ward.trim());
    if (nextFilters.minPrice) params.set("minPrice", nextFilters.minPrice);
    if (nextFilters.maxPrice) params.set("maxPrice", nextFilters.maxPrice);
    if (nextPage > 1) params.set("page", String(nextPage));
    const query = params.toString();
    router.replace(query ? `/find-room?${query}` : "/find-room", { scroll: false });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextFilters = {
      q: String(formData.get("q") ?? ""),
      kind: String(formData.get("kind") ?? ""),
      city: String(formData.get("city") ?? ""),
      ward: String(formData.get("ward") ?? ""),
      minPrice: String(formData.get("minPrice") ?? ""),
      maxPrice: String(formData.get("maxPrice") ?? ""),
    };
    setDraftFilters(nextFilters);
    setFilters(nextFilters);
    setPage(1);
    syncUrl(nextFilters);
    const nextApiFilters = toApiFilters(nextFilters, 1);
    if (JSON.stringify(nextApiFilters) === JSON.stringify(apiFilters)) {
      void listingsQuery.refetch();
    }
  }

  function changePage(nextPage: number) {
    const safePage = Math.min(pageCount, Math.max(1, nextPage));
    setPage(safePage);
    syncUrl(filters, safePage);
  }

  return (
    <>
      <section className="border-b border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
          <p className="text-sm font-semibold text-[#b85e15]">{t("eyebrow")}</p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
                {t("title")}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                {t("subtitle")}
              </p>
            </div>
            <button
              type="button"
              aria-expanded={mapOpen}
              aria-controls="find-room-map"
              onClick={() => setMapOpen((open) => !open)}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-[#123b70] px-4 py-2.5 text-sm font-semibold text-[#123b70] transition hover:bg-white md:self-auto"
            >
              <Map className="size-4" /> {mapOpen ? t("hideMap") : t("showMap")}
            </button>
          </div>

          <form
            action="/find-room"
            method="get"
            onSubmit={submitSearch}
            className="mt-7 grid gap-4 border border-[#e8e2d8] bg-white p-4 shadow-[0_16px_35px_-28px_rgba(15,23,42,0.45)] md:grid-cols-2 lg:p-5 xl:grid-cols-14 xl:items-end"
          >
            <label className="text-sm font-semibold text-slate-700 xl:col-span-3">
              {t("keywordLabel")}
              <span className="relative mt-1.5 block">
                <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" />
                <input
                  name="q"
                  value={draftFilters.q}
                  onChange={(event) =>
                    setDraftFilters((current) => ({ ...current, q: event.target.value }))
                  }
                  placeholder={t("keywordPlaceholder")}
                  maxLength={120}
                  className="h-11 w-full border border-slate-300 pr-3 pl-9 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
                />
              </span>
            </label>
            <label className="text-sm font-semibold text-slate-700 xl:col-span-2">
              {t("kindLabel")}
              <select
                name="kind"
                value={draftFilters.kind}
                onChange={(event) =>
                  setDraftFilters((current) => ({ ...current, kind: event.target.value }))
                }
                className="mt-1.5 h-11 w-full border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              >
                <option value="">{t("kindAll")}</option>
                <option value="room">{t("kindRoom")}</option>
                <option value="studio">{t("kindStudio")}</option>
                <option value="house">{t("kindHouse")}</option>
              </select>
            </label>
            <div className="xl:col-span-2">
              <SearchableSelect
                label={<span className="font-semibold text-slate-700">{t("cityLabel")}</span>}
                options={provinceOptions}
                value={selectedCityValue}
                allowCustomValue
                onValueChange={(value) => {
                  const province = provincesQuery.data?.find((item) => item.code === value);
                  setSelectedProvinceCode(province?.code ?? "");
                  setDraftFilters((current) => ({
                    ...current,
                    city: province?.name ?? value,
                    ward: "",
                  }));
                }}
                placeholder={t("cityAllPlaceholder")}
                searchPlaceholder={t("citySearchPlaceholder")}
                emptyText={provincesQuery.isError ? t("listLoadFailed") : t("noResults")}
                isLoading={provincesQuery.isLoading}
                triggerClassName="mt-1.5 h-11 rounded-none border-slate-300 shadow-none"
              />
              <input type="hidden" name="city" value={draftFilters.city} />
            </div>
            <div className="xl:col-span-2">
              <SearchableSelect
                label={<span className="font-semibold text-slate-700">{t("wardLabel")}</span>}
                options={communeOptions}
                value={communeCode}
                onValueChange={(value) => {
                  const commune = communesQuery.data?.find((item) => item.code === value);
                  setDraftFilters((current) => ({ ...current, ward: commune?.name ?? "" }));
                }}
                placeholder={provinceCode ? t("wardAllPlaceholder") : t("wardNeedCityFirst")}
                searchPlaceholder={t("wardSearchPlaceholder")}
                emptyText={communesQuery.isError ? t("listLoadFailed") : t("noResults")}
                isLoading={communesQuery.isLoading}
                disabled={!provinceCode}
                triggerClassName="mt-1.5 h-11 rounded-none border-slate-300 shadow-none"
              />
              <input type="hidden" name="ward" value={draftFilters.ward} />
            </div>
            <PriceRangeFilter
              minPrice={draftFilters.minPrice}
              maxPrice={draftFilters.maxPrice}
              onChange={(range) => setDraftFilters((current) => ({ ...current, ...range }))}
            />
            <button
              type="submit"
              disabled={listingsQuery.isFetching}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-end rounded-full bg-[#123b70] px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-wait disabled:opacity-70 md:col-span-2 xl:col-span-1"
            >
              {listingsQuery.isFetching ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <SlidersHorizontal className="size-4" />
              )}
              {listingsQuery.isFetching ? t("filtering") : t("filter")}
            </button>
          </form>
        </div>
      </section>

      {mapOpen && (
        <ListingMap
          listings={mapListingsQuery.data?.data?.rows ?? []}
          highlightedListingId={highlightedListingId}
          isLoading={mapListingsQuery.isPending}
          isError={mapListingsQuery.isError}
          onRetry={() => void mapListingsQuery.refetch()}
        />
      )}

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
              {t("openListingsEyebrow")}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              {t("publishedListingsTitle")}
            </h2>
            {!listingsQuery.isError && (
              <p className="mt-2 text-sm text-slate-600" aria-live="polite">
                {listingsQuery.isFetching
                  ? t("updatingResults")
                  : t("resultsCount", { count: result?.count ?? 0 })}
              </p>
            )}
          </div>
          <Link
            href="/owner-application"
            className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          >
            {t("ownerCta")} <ArrowRight className="ml-1 inline size-4" />
          </Link>
        </div>

        {listingsQuery.isLoading ? (
          <div
            className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3 xl:grid-cols-4"
            aria-label={t("loadingListingsAria")}
            aria-busy="true"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="h-72 animate-pulse rounded-xl bg-slate-200/70" />
            ))}
          </div>
        ) : listingsQuery.isError ? (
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
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing) => (
                <PublicListingCard
                  key={listing.listing_id}
                  listing={listing}
                  saved={savedIds.has(listing.listing_id)}
                  onHoverChange={setHighlightedListingId}
                />
              ))}
            </div>
            <PublicPagination
              page={result?.page ?? page}
              pageCount={pageCount}
              onChange={changePage}
              label={t("paginationLabel")}
            />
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
            {page > 1 && (
              <button
                type="button"
                onClick={() => changePage(1)}
                className="mt-4 inline-flex min-h-11 items-center rounded-full border border-[#123b70] px-4 text-sm font-semibold text-[#123b70] transition hover:bg-white"
              >
                {t("backToFirstPage")}
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
