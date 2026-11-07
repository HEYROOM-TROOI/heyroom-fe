"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Marker as LeafletMarker } from "leaflet";
import { MapContainer, Popup, useMap, useMapEvents } from "react-leaflet";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { propertyTypeLabel } from "@/lib/rental-property";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";
import { hasVietmapTilemapKey } from "@/lib/maps/map-links";
import { VietmapVectorLayer } from "@/components/maps/VietmapVectorLayer";
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import "leaflet/dist/leaflet.css";

const LABEL_ZOOM_THRESHOLD = 13;

function ZoomLevel({ onChange }: { onChange: (zoom: number) => void }) {
  const map = useMapEvents({
    zoomend: () => onChange(map.getZoom()),
  });

  useEffect(() => onChange(map.getZoom()), [map, onChange]);
  return null;
}

function MapViewport({
  listings,
  selected,
}: {
  listings: PublicProperty[];
  selected?: PublicProperty;
}) {
  const map = useMap();
  const coordinateKey = listings
    .map((listing) => `${listing.listing_id}:${listing.latitude}:${listing.longitude}`)
    .join("|");

  useEffect(() => {
    if (selected?.latitude != null && selected.longitude != null) {
      map.setView([selected.latitude, selected.longitude], 17, { animate: true });
      return;
    }
    const bounds = listings.map(
      (listing) =>
        [listing.latitude as number, listing.longitude as number] as [number, number],
    );
    if (bounds.length === 1) {
      map.setView(bounds[0], 17, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, {
        padding: [36, 36],
        maxZoom: 16,
        animate: true,
      });
    }
  }, [coordinateKey, listings, map, selected]);

  return null;
}

export default function PublicListingMapCanvas({
  listings,
  selectedId,
  highlightedId,
  onSelect,
  onPreview,
}: {
  listings: PublicProperty[];
  selectedId: string | null;
  highlightedId: string | null;
  onSelect: (listingId: string) => void;
  onPreview: (listingId: string | null) => void;
}) {
  const router = useRouter();
  const t = useTranslations("public.findRoom.map");
  const locale = useLocale() as AppLocale;
  const [hoveredMarkerKey, setHoveredMarkerKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(6);
  const [mapUnavailable, setMapUnavailable] = useState(!hasVietmapTilemapKey);
  const popupCloseTimerRef = useRef<number | null>(null);
  const activeMarkerRef = useRef<LeafletMarker | null>(null);

  const cancelPendingPopupClose = () => {
    if (popupCloseTimerRef.current == null) return;
    window.clearTimeout(popupCloseTimerRef.current);
    popupCloseTimerRef.current = null;
  };

  const schedulePopupClose = (marker: LeafletMarker, markerKey: string) => {
    cancelPendingPopupClose();
    popupCloseTimerRef.current = window.setTimeout(() => {
      setHoveredMarkerKey((current) => (current === markerKey ? null : current));
      onPreview(null);
      marker.closePopup();
      popupCloseTimerRef.current = null;
    }, 350);
  };

  useEffect(
    () => () => {
      if (popupCloseTimerRef.current != null) {
        window.clearTimeout(popupCloseTimerRef.current);
      }
    },
    [],
  );

  const selected = listings.find((listing) => listing.listing_id === selectedId);
  const markerGroups = useMemo(() => {
    const groups = new Map<string, PublicProperty[]>();

    listings.forEach((listing) => {
      const key = `${listing.latitude?.toFixed(6)}:${listing.longitude?.toFixed(6)}`;
      groups.set(key, [...(groups.get(key) ?? []), listing]);
    });

    return [...groups.values()];
  }, [listings]);

  return (
    <div className="relative h-full min-h-[360px] w-full">
      <MapContainer
        center={[16.0471, 108.2062]}
        zoom={6}
        minZoom={1}
        scrollWheelZoom
        zoomAnimation
        markerZoomAnimation
        maxBounds={[
          [180, -Infinity],
          [-180, Infinity],
        ]}
        maxBoundsViscosity={1}
        className="h-full w-full bg-[#f1eee7]"
      >
        <VietmapVectorLayer
          onTileError={() => setMapUnavailable(true)}
          onTileLoad={() => setMapUnavailable(false)}
        />
        <ZoomLevel onChange={setZoom} />
        <MapViewport listings={listings} selected={selected} />
        {markerGroups.map((group) => {
          const listing = group[0];
          const markerKey = `${listing.latitude}:${listing.longitude}`;
          const linkedListing =
            group.find((item) => item.listing_id === highlightedId) ??
            group.find((item) => item.listing_id === selectedId);
          const hovered = hoveredMarkerKey === markerKey;
          const active = hovered || Boolean(linkedListing);
          const markerLabel =
            linkedListing?.title ??
            (group.length > 1
              ? t("markerGroupLabel", { name: listing.name, count: group.length })
              : listing.title);
          const previewListing = linkedListing ?? listing;
          return (
            <PublicListingMarker
              key={markerKey}
              position={[listing.latitude as number, listing.longitude as number]}
              label={markerLabel}
              active={active}
              showLabel={zoom >= LABEL_ZOOM_THRESHOLD}
              eventHandlers={{
                mouseover: (event) => {
                  cancelPendingPopupClose();
                  activeMarkerRef.current = event.target;
                  setHoveredMarkerKey(markerKey);
                  onPreview(previewListing.listing_id);
                  event.target.openPopup();
                },
                mouseout: (event) => {
                  schedulePopupClose(event.target, markerKey);
                },
                click: () => {
                  const targetListing = linkedListing ?? listing;
                  if (selectedId === targetListing.listing_id) {
                    router.push(
                      `/find-room/listing/${encodeURIComponent(targetListing.slug)}`,
                    );
                    return;
                  }
                  onSelect(targetListing.listing_id);
                },
              }}
            >
              <Popup>
                <div
                  className="min-w-52"
                  onMouseEnter={() => {
                    cancelPendingPopupClose();
                    setHoveredMarkerKey(markerKey);
                    onPreview(previewListing.listing_id);
                  }}
                  onMouseLeave={() => {
                    if (activeMarkerRef.current) {
                      schedulePopupClose(activeMarkerRef.current, markerKey);
                    }
                  }}
                >
                  <p className="text-sm font-semibold text-slate-900">{previewListing.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {propertyTypeLabel(previewListing.property_type, locale)} ·{" "}
                    {t("roomsAvailable", { count: previewListing.rooms.length })}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#123b70]">
                    {formatPublicListingRentRange(previewListing, locale)}
                  </p>
                  <Link
                    href={`/find-room/listing/${encodeURIComponent(previewListing.slug)}`}
                    className="mt-2 inline-block text-xs font-semibold text-[#123b70]"
                  >
                    {t("viewDetails")}
                  </Link>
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
