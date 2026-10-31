"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { propertyTypeLabel } from "@/lib/rental-property";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

const PublicListingMapCanvas = dynamic(() => import("./PublicListingMapCanvas"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse bg-[#f1eee7]" />,
});

function hasValidCoordinates(listing: PublicProperty): boolean {
  return (
    listing.latitude != null &&
    listing.longitude != null &&
    Number.isFinite(listing.latitude) &&
    Number.isFinite(listing.longitude) &&
    listing.latitude >= -90 &&
    listing.latitude <= 90 &&
    listing.longitude >= -180 &&
    listing.longitude <= 180
  );
}

export function ListingMap({
  listings,
  highlightedListingId,
}: {
  listings: PublicProperty[];
  highlightedListingId?: string | null;
}) {
  const router = useRouter();
  const t = useTranslations("public.findRoom.map");
  const locale = useLocale() as AppLocale;
  const locatedListings = useMemo(() => listings.filter(hasValidCoordinates), [listings]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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
      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-10">
        <div>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900">{t("title")}</h2>
              <p className="mt-1 text-sm text-slate-600">{t("subtitle")}</p>
            </div>
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-[#123b70] underline underline-offset-4"
            >
              © OpenStreetMap contributors
            </a>
          </div>
          <div className="overflow-hidden border border-slate-200">
            <PublicListingMapCanvas
              listings={locatedListings}
              selectedId={effectiveSelectedId}
              highlightedId={highlightedListingId ?? null}
              onSelect={setSelectedId}
              onPreview={setHoveredId}
            />
          </div>
        </div>

        <div
          className="flex max-h-[477px] flex-col border border-slate-200 bg-[#faf9f6] lg:h-[477px]"
          onMouseLeave={() => setHoveredId(null)}
        >
          <div
            className="h-36 shrink-0 border-b border-slate-200 bg-white p-4"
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
                    href={`https://www.openstreetmap.org/?mlat=${preview.latitude}&mlon=${preview.longitude}#map=17/${preview.latitude}/${preview.longitude}`}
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
            {locatedListings.length ? (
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
    </section>
  );
}
