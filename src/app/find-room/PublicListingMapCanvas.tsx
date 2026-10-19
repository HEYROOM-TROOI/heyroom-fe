"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Marker as LeafletMarker } from "leaflet";
import { MapContainer, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { propertyTypeLabel } from "@/lib/rental-property";
import "leaflet/dist/leaflet.css";

const LABEL_ZOOM_THRESHOLD = 13;

function formatRentRange(listing: PublicProperty): string {
  const rents = listing.rooms.map((room) => room.monthly_rent);
  if (!rents.length && listing.monthly_rent != null) rents.push(listing.monthly_rent);
  if (!rents.length) return "Liên hệ";

  const minimum = Math.min(...rents);
  const maximum = Math.max(...rents);
  const format = (value: number) => new Intl.NumberFormat("vi-VN").format(value);
  return minimum === maximum
    ? `${format(minimum)} ₫/tháng`
    : `${format(minimum)} – ${format(maximum)} ₫/tháng`;
}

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
  const [hoveredMarkerKey, setHoveredMarkerKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(6);
  const popupCloseTimerRef = useRef<number | null>(null);
  const activeMarkerRef = useRef<LeafletMarker | null>(null);
  const selectedIdRef = useRef(selectedId);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const cancelPendingPopupClose = () => {
    if (popupCloseTimerRef.current == null) return;
    window.clearTimeout(popupCloseTimerRef.current);
    popupCloseTimerRef.current = null;
  };

  const schedulePopupClose = (
    marker: LeafletMarker,
    markerKey: string,
    groupIds: string[],
  ) => {
    cancelPendingPopupClose();
    popupCloseTimerRef.current = window.setTimeout(() => {
      setHoveredMarkerKey((current) => (current === markerKey ? null : current));
      onPreview(null);
      if (!selectedIdRef.current || !groupIds.includes(selectedIdRef.current)) {
        marker.closePopup();
      }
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
    <MapContainer
      center={[16.0471, 108.2062]}
      zoom={6}
      scrollWheelZoom
      zoomAnimation
      markerZoomAnimation
      className="h-[420px] w-full bg-[#f1eee7]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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
          (group.length > 1 ? `${listing.name} · ${group.length} tin` : listing.title);
        const previewListing = linkedListing ?? listing;
        const groupIds = group.map((item) => item.listing_id);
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
                schedulePopupClose(event.target, markerKey, groupIds);
              },
              click: () => {
                const targetListing = linkedListing ?? listing;
                if (selectedId === targetListing.listing_id) {
                  router.push(`/find-room/listing/${encodeURIComponent(targetListing.slug)}`);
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
                    schedulePopupClose(activeMarkerRef.current, markerKey, groupIds);
                  }
                }}
              >
                <p className="text-sm font-semibold text-slate-900">{previewListing.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {propertyTypeLabel(previewListing.property_type)} ·{" "}
                  {previewListing.rooms.length} phòng đang nhận yêu cầu
                </p>
                <p className="mt-2 text-sm font-semibold text-[#123b70]">
                  {formatRentRange(previewListing)}
                </p>
                <Link
                  href={`/find-room/listing/${encodeURIComponent(previewListing.slug)}`}
                  className="mt-2 inline-block text-xs font-semibold text-[#123b70]"
                >
                  Xem chi tiết
                </Link>
              </div>
            </Popup>
          </PublicListingMarker>
        );
      })}
    </MapContainer>
  );
}
