"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { propertyTypeLabel } from "@/lib/rental-property";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";

import { TrackAsiaCanvas, useTrackAsiaMap } from "@/components/maps/TrackAsiaCanvas";
import { LngLatBounds, type Popup } from "trackasia-gl";
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

const LABEL_ZOOM_THRESHOLD = 13;
const BOUNDARY_SOURCE = "heyroom-province";
const BOUNDARY_FILL = "heyroom-province-fill";
const BOUNDARY_LINE = "heyroom-province-line";

export type ProvinceBoundary = {
  type: "Feature";
  bbox: [number, number, number, number];
  properties: Record<string, never>;
  geometry:
    | { type: "Polygon"; coordinates: number[][][] }
    | { type: "MultiPolygon"; coordinates: number[][][][] };
};

function ProvinceOutline({ boundary }: { boundary?: ProvinceBoundary }) {
  const map = useTrackAsiaMap();

  useEffect(() => {
    if (!boundary) return;
    map.addSource(BOUNDARY_SOURCE, { type: "geojson", data: boundary });
    const firstLabel = map.getStyle().layers.find((layer) => layer.type === "symbol")?.id;
    map.addLayer(
      {
        id: BOUNDARY_FILL,
        source: BOUNDARY_SOURCE,
        type: "fill",
        paint: { "fill-color": "#1685d4", "fill-opacity": 0.14 },
      },
      firstLabel,
    );
    map.addLayer(
      {
        id: BOUNDARY_LINE,
        source: BOUNDARY_SOURCE,
        type: "line",
        layout: { "line-join": "round" },
        paint: { "line-color": "#1262ac", "line-width": 2.5 },
      },
      firstLabel,
    );
    return () => {
      // TrackAsiaCanvas can dispose the style before this effect is cleaned up.
      if (!map.getStyle()) return;
      if (map.getLayer(BOUNDARY_LINE)) map.removeLayer(BOUNDARY_LINE);
      if (map.getLayer(BOUNDARY_FILL)) map.removeLayer(BOUNDARY_FILL);
      if (map.getSource(BOUNDARY_SOURCE)) map.removeSource(BOUNDARY_SOURCE);
    };
  }, [boundary, map]);

  return null;
}

function ZoomLevel({ onChange }: { onChange: (zoom: number) => void }) {
  const map = useTrackAsiaMap();
  useEffect(() => {
    const handleZoom = () => onChange(map.getZoom());
    map.on("zoomend", handleZoom);
    handleZoom();
    return () => {
      map.off("zoomend", handleZoom);
    };
  }, [map, onChange]);
  return null;
}

function MapViewport({
  listings,
  selected,
  boundary,
}: {
  listings: PublicProperty[];
  selected?: PublicProperty;
  boundary?: ProvinceBoundary;
}) {
  const map = useTrackAsiaMap();
  const coordinateKey = listings
    .map((listing) => `${listing.listing_id}:${listing.latitude}:${listing.longitude}`)
    .join("|");

  useEffect(() => {
    if (selected?.latitude != null && selected.longitude != null) {
      map.easeTo({ center: [selected.longitude, selected.latitude], zoom: 17 });
      return;
    }
    if (boundary) {
      const [west, south, east, north] = boundary.bbox;
      map.fitBounds(
        [
          [west, south],
          [east, north],
        ],
        { padding: 36, maxZoom: 12 },
      );
      return;
    }
    const bounds = listings.map(
      (listing) =>
        [listing.longitude as number, listing.latitude as number] as [number, number],
    );
    if (bounds.length === 1) {
      map.easeTo({ center: bounds[0], zoom: 17 });
    } else if (bounds.length > 1) {
      const extent = new LngLatBounds();
      bounds.forEach((position) => extent.extend(position));
      map.fitBounds(extent, {
        padding: 36,
        maxZoom: 16,
        animate: true,
      });
    }
  }, [boundary, coordinateKey, listings, map, selected]);

  return null;
}

export default function PublicListingMapCanvas({
  listings,
  boundary,
  selectedId,
  highlightedId,
  onSelect,
  onPreview,
}: {
  listings: PublicProperty[];
  boundary?: ProvinceBoundary;
  selectedId: string | null;
  highlightedId: string | null;
  onSelect: (listingId: string) => void;
  onPreview?: (listingId: string | null) => void;
}) {
  const router = useRouter();
  const t = useTranslations("public.findRoom.map");
  const locale = useLocale() as AppLocale;
  const [hoveredMarkerKey, setHoveredMarkerKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(6);
  const popupCloseTimerRef = useRef<number | null>(null);
  const activeMarkerRef = useRef<Popup | null>(null);

  const cancelPendingPopupClose = () => {
    if (popupCloseTimerRef.current == null) return;
    window.clearTimeout(popupCloseTimerRef.current);
    popupCloseTimerRef.current = null;
  };

  const schedulePopupClose = (marker: Popup, markerKey: string) => {
    cancelPendingPopupClose();
    popupCloseTimerRef.current = window.setTimeout(() => {
      setHoveredMarkerKey((current) => (current === markerKey ? null : current));
      onPreview?.(null);
      marker.remove();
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
      <TrackAsiaCanvas
        options={{
          center: [108.2062, 16.0471],
          zoom: 6,
          minZoom: 1,
          dragRotate: false,
          pitchWithRotate: false,
        }}
        className="h-full w-full bg-[#f1eee7]"
        unavailableLabel={t("mapUnavailable")}
      >
        <ZoomLevel onChange={setZoom} />
        <ProvinceOutline boundary={boundary} />
        <MapViewport listings={listings} selected={selected} boundary={boundary} />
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
          const rentLabel = formatPublicListingRentRange(previewListing, locale);
          return (
            <PublicListingMarker
              key={markerKey}
              position={[listing.longitude as number, listing.latitude as number]}
              label={markerLabel}
              visibleLabel={boundary ? rentLabel : markerLabel}
              active={active}
              showLabel={Boolean(boundary) || zoom >= LABEL_ZOOM_THRESHOLD}
              onMouseEnter={(popup) => {
                cancelPendingPopupClose();
                if (activeMarkerRef.current !== popup) activeMarkerRef.current?.remove();
                activeMarkerRef.current = popup;
                setHoveredMarkerKey(markerKey);
                onPreview?.(previewListing.listing_id);
              }}
              onMouseLeave={(popup) => {
                schedulePopupClose(popup, markerKey);
              }}
              onSelect={() => {
                const targetListing = linkedListing ?? listing;
                if (selectedId === targetListing.listing_id) {
                  router.push(`/find-room/listing/${encodeURIComponent(targetListing.slug)}`);
                  return;
                }
                onSelect(targetListing.listing_id);
              }}
            >
              <div
                className="min-w-52"
                onMouseEnter={() => {
                  cancelPendingPopupClose();
                  setHoveredMarkerKey(markerKey);
                  onPreview?.(previewListing.listing_id);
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
                <p className="mt-2 text-sm font-semibold text-[#123b70]">{rentLabel}</p>
                <Link
                  href={`/find-room/listing/${encodeURIComponent(previewListing.slug)}`}
                  className="mt-2 inline-block text-xs font-semibold text-[#123b70]"
                >
                  {t("viewDetails")}
                </Link>
              </div>
            </PublicListingMarker>
          );
        })}
      </TrackAsiaCanvas>
    </div>
  );
}
