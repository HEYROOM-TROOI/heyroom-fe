"use client";

import { useEffect, useMemo } from "react";
import { LngLatBounds } from "trackasia-gl";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import { TrackAsiaCanvas, useTrackAsiaMap } from "@/components/maps/TrackAsiaCanvas";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";

function MapViewport({ listings }: { listings: PublicProperty[] }) {
  const map = useTrackAsiaMap();
  const positions = useMemo(
    () =>
      listings.flatMap((listing) =>
        listing.latitude != null && listing.longitude != null
          ? [[listing.longitude, listing.latitude] as [number, number]]
          : [],
      ),
    [listings],
  );

  useEffect(() => {
    if (positions.length === 1) {
      map.jumpTo({ center: positions[0], zoom: 14 });
      return;
    }

    if (positions.length > 1) {
      const bounds = new LngLatBounds();
      positions.forEach((position) => bounds.extend(position));
      map.fitBounds(bounds, {
        padding: 42,
        maxZoom: 8,
        animate: false,
      });
    }
  }, [map, positions]);

  return null;
}

function groupNearbyListings(listings: PublicProperty[]) {
  const groups = new Map<string, PublicProperty[]>();

  listings.forEach((listing) => {
    if (listing.latitude == null || listing.longitude == null) return;
    const key = `${listing.latitude.toFixed(2)}:${listing.longitude.toFixed(2)}`;
    groups.set(key, [...(groups.get(key) ?? []), listing]);
  });

  return [...groups.values()];
}

export default function HomeRentalMapCanvas({ listings }: { listings: PublicProperty[] }) {
  const t = useTranslations("public.findRoom.map");
  const locale = useLocale() as AppLocale;
  const markerGroups = useMemo(() => groupNearbyListings(listings), [listings]);

  return (
    <div className="relative h-full w-full" role="region" aria-label={t("aria")}>
      <TrackAsiaCanvas
        options={{
          center: [108.2062, 16.0471],
          zoom: 6,
          minZoom: 4,
          maxZoom: 18,
          scrollZoom: false,
          dragRotate: false,
          pitchWithRotate: false,
        }}
        className="h-full w-full bg-[#e2e8e5]"
        unavailableLabel={t("mapUnavailable")}
      >
        <MapViewport listings={listings} />
        {markerGroups.map((group) => {
          const listing = group[0];
          const district = listing.district?.trim();
          const region = district && !/^\d+$/.test(district) ? district : listing.city;
          const label =
            group.length > 1
              ? t("markerGroupLabel", { name: region, count: group.length })
              : region;

          return (
            <PublicListingMarker
              key={`${listing.latitude}:${listing.longitude}`}
              position={[listing.longitude as number, listing.latitude as number]}
              label={label}
              showLabel
            >
              <div className="max-h-60 min-w-56 overflow-y-auto">
                {group.map((item) => (
                  <article
                    key={item.listing_id}
                    className="border-b border-slate-200 py-2 last:border-b-0"
                  >
                    <h4 className="text-sm font-semibold text-slate-950">{item.title}</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {[item.ward, item.district, item.city].filter(Boolean).join(", ")}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#123b70]">
                      {formatPublicListingRentRange(item, locale)}
                    </p>
                    <Link
                      href={`/find-room/listing/${encodeURIComponent(item.slug)}`}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#123b70] underline underline-offset-2"
                    >
                      {t("viewDetails")}
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            </PublicListingMarker>
          );
        })}
      </TrackAsiaCanvas>
    </div>
  );
}
