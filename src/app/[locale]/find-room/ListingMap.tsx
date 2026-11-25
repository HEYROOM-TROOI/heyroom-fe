"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { ExternalLink, MapPin, MapPinned, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { hasValidCoordinates } from "./listing-coordinates";
import type { ProvinceBoundary } from "./PublicListingMapCanvas";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { propertyTypeLabel } from "@/lib/rental-property";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";
import { getTrackAsiaLocationUrl } from "@/lib/maps/map-links";
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

const PublicListingMapCanvas = dynamic(() => import("./PublicListingMapCanvas"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[360px] animate-pulse bg-[#f1eee7]" />,
});

export function ListingMap({
  listings,
  highlightedListingId,
  isLoading,
  isError,
  onRetry,
  onClose,
}: {
  listings: PublicProperty[];
  highlightedListingId?: string | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const t = useTranslations("public.findRoom.map");
  const pageT = useTranslations("public.findRoom");
  const locale = useLocale() as AppLocale;
  const locatedListings = useMemo(() => listings.filter(hasValidCoordinates), [listings]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const [provinceCode, setProvinceCode] = useState("");
  const provinces = useAddressKitProvinces();
  const boundary = useQuery({
    queryKey: ["province-boundary", provinceCode],
    enabled: Boolean(provinceCode),
    staleTime: Infinity,
    queryFn: async ({ signal }): Promise<ProvinceBoundary> => {
      const response = await fetch(
        `/maps/provinces/${encodeURIComponent(provinceCode)}.geojson`,
        {
          signal,
        },
      );
      if (!response.ok) throw new Error(`Boundary request failed (${response.status})`);
      return response.json();
    },
  });

  const selected = locatedListings.find((listing) => listing.listing_id === selectedId);
  const effectiveSelectedId = selected?.listing_id ?? null;
  const previewId = hoveredId ?? highlightedListingId ?? effectiveSelectedId;
  const preview = locatedListings.find((listing) => listing.listing_id === previewId);

  return (
    <section
      id="find-room-map"
      aria-label={t("aria")}
      className="border-b border-[#e8e2d8] bg-white"
    >
      <div className="w-full px-4 py-5 sm:px-6 lg:px-8">
        <div className="mb-4 flex min-w-0 items-center gap-3 rounded-xl border border-[#e8e2d8] bg-[#fbfaf7] px-3 py-2 sm:px-4">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold text-[#123b70] sm:flex-none">
            <MapPinned className="hidden size-5 shrink-0 sm:block" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t("provinceLabel")}</span>
            <select
              value={provinceCode}
              onChange={(event) => {
                setProvinceCode(event.target.value);
                setSelectedId(null);
                setHoveredId(null);
              }}
              disabled={!provinces.data}
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 text-sm font-medium text-slate-900 focus-visible:outline-2 focus-visible:outline-[#123b70] sm:w-64"
            >
              <option value="">{t("allProvinces")}</option>
              {provinces.data?.map((province) => (
                <option key={province.code} value={province.code}>
                  {province.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={onClose}
            aria-label={pageT("hideMap")}
            className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#123b70] hover:bg-[#123b70]/5 focus-visible:outline-2 focus-visible:outline-[#123b70]"
          >
            <X className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">{pageT("hideMap")}</span>
          </button>
        </div>
        {provinces.isError || boundary.isError ? (
          <p className="mb-3 flex items-center gap-2 text-sm text-amber-900" role="status">
            {provinces.isError ? t("provinceLoadError") : t("boundaryLoadError")}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() =>
                void (provinces.isError ? provinces.refetch() : boundary.refetch())
              }
            >
              {t("retry")}
            </button>
          </p>
        ) : provinceCode && boundary.isPending ? (
          <p className="mb-3 text-sm text-slate-600" role="status">
            {t("boundaryLoading")}
          </p>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(300px,3fr)]">
          <div className="h-[min(58svh,560px)] min-h-[360px] overflow-hidden border border-slate-200 lg:h-[min(80svh,820px)] lg:min-h-[520px]">
            {isLoading ? (
              <div
                className="flex h-full min-h-[360px] items-center justify-center bg-[#f1eee7] text-sm text-slate-600"
                aria-live="polite"
                aria-busy="true"
              >
                {t("loadingResults")}
              </div>
            ) : isError ? (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 bg-[#f1eee7] p-4 text-center">
                <p className="text-sm text-slate-700" role="alert">
                  {t("loadError")}
                </p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800"
                >
                  {t("retry")}
                </button>
              </div>
            ) : (
              <PublicListingMapCanvas
                listings={locatedListings}
                boundary={boundary.data}
                selectedId={effectiveSelectedId}
                highlightedId={highlightedListingId ?? null}
                onSelect={setSelectedId}
                onPreview={setHoveredId}
              />
            )}
          </div>

          <div
            className="flex max-h-[46svh] min-h-[320px] flex-col border border-slate-200 bg-[#faf9f6] lg:h-[min(80svh,820px)] lg:max-h-none lg:min-h-[520px]"
            onMouseLeave={() => setHoveredId(null)}
          >
            <div
              className="min-h-32 shrink-0 border-b border-slate-200 bg-white p-4"
              aria-live="polite"
            >
              {preview ? (
                <>
                  <p className="line-clamp-1 text-sm font-semibold text-slate-950">
                    {preview.name}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                    {propertyTypeLabel(preview.property_type, locale)} ·{" "}
                    {t("roomsAvailable", { count: preview.rooms.length })}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#123b70]">
                    {formatPublicListingRentRange(preview, locale)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-[#123b70]">
                    <Link href={`/find-room/listing/${encodeURIComponent(preview.slug)}`}>
                      {t("viewDetails")}
                    </Link>
                    <a
                      href={getTrackAsiaLocationUrl(
                        Number(preview.latitude),
                        Number(preview.longitude),
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("openMapExternal")} <ExternalLink className="inline size-3.5" />
                    </a>
                  </div>
                </>
              ) : (
                <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
                  {t("emptyPreview")}
                </div>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {isLoading ? (
                <p className="p-3 text-sm text-slate-500">{t("loadingResults")}</p>
              ) : isError ? (
                <p className="p-3 text-sm text-slate-500">{t("loadError")}</p>
              ) : locatedListings.length ? (
                <ul className="space-y-2">
                  {locatedListings.map((listing) => {
                    const active = listing.listing_id === effectiveSelectedId;
                    return (
                      <li key={listing.listing_id}>
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredId(listing.listing_id)}
                          onFocus={() => setHoveredId(listing.listing_id)}
                          onBlur={() => setHoveredId(null)}
                          onClick={() => {
                            if (active) {
                              router.push(
                                `/find-room/listing/${encodeURIComponent(listing.slug)}`,
                              );
                              return;
                            }
                            setSelectedId(listing.listing_id);
                          }}
                          className={`w-full border p-3 text-left transition ${active ? "border-[#123b70] bg-white shadow-sm" : "border-transparent hover:border-slate-200 hover:bg-white"}`}
                        >
                          <span className="flex items-start gap-2 text-sm font-semibold text-slate-900">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-[#b85e15]" />
                            {listing.title}
                          </span>
                          <span className="mt-1 block pl-6 text-xs text-slate-500">
                            {[listing.ward, listing.district, listing.city]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="p-3 text-sm text-slate-500">{t("noCoordinates")}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
