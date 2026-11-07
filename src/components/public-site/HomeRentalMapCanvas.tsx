"use client";

import { useEffect, useMemo, useState } from "react";
import { latLngBounds } from "leaflet";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { MapContainer, Popup, useMap } from "react-leaflet";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import { VietmapVectorLayer } from "@/components/maps/VietmapVectorLayer";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";
import { hasVietmapTilemapKey } from "@/lib/maps/map-links";
import "leaflet/dist/leaflet.css";

function MapViewport({ listings }: { listings: PublicProperty[] }) {
  const map = useMap();
  const positions = useMemo(
    () =>
      listings.flatMap((listing) =>
        listing.latitude != null && listing.longitude != null
          ? [[listing.latitude, listing.longitude] as [number, number]]
          : [],
      ),
    [listings],
  );

  useEffect(() => {
    if (positions.length === 1) {
      map.setView(positions[0], 14, { animate: false });
      return;
    }

    if (positions.length > 1) {
      map.fitBounds(latLngBounds(positions), {
        padding: [42, 42],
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
  const [mapUnavailable, setMapUnavailable] = useState(!hasVietmapTilemapKey);
  const markerGroups = useMemo(() => groupNearbyListings(listings), [listings]);

  return (
    <div className="relative h-full w-full" role="region" aria-label={t("aria")}>
      <MapContainer
        center={[16.0471, 108.2062]}
        zoom={6}
        minZoom={4}
        maxZoom={18}
        maxBounds={[
          [180, -Infinity],
          [-180, Infinity],
        ]}
        maxBoundsViscosity={1}
        scrollWheelZoom={false}
        zoomAnimation
        markerZoomAnimation
        className="h-full w-full bg-[#e2e8e5]"
      >
        <VietmapVectorLayer
          onTileError={() => setMapUnavailable(true)}
          onTileLoad={() => setMapUnavailable(false)}
        />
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
              position={[listing.latitude as number, listing.longitude as number]}
              label={label}
              showLabel
            >
              <Popup>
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
              </Popup>
            </PublicListingMarker>
          );
        })}
      </MapContainer>
      {mapUnavailable ? (
        <div
          className="pointer-events-none absolute inset-x-3 top-3 z-[1000] rounded-md bg-white/95 px-3 py-2 text-center text-xs text-amber-800 shadow"
          role="status"
        >
          {t("mapUnavailable")}
        </div>
      ) : null}
    </div>
  );
}
