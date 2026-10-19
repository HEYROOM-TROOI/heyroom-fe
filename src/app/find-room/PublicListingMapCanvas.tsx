"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapContainer, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import "leaflet/dist/leaflet.css";

const LABEL_ZOOM_THRESHOLD = 13;

function formatRent(value: number | null): string {
  return value == null ? "Liên hệ" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫/tháng`;
}

function listingRent(listing: PublicProperty): number | null {
  if (listing.monthly_rent != null) return listing.monthly_rent;
  if (!listing.rooms.length) return null;
  return Math.min(...listing.rooms.map((room) => room.monthly_rent));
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
}: {
  listings: PublicProperty[];
  selectedId: string | null;
  highlightedId: string | null;
  onSelect: (listingId: string) => void;
}) {
  const router = useRouter();
  const [hoveredMarkerKey, setHoveredMarkerKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(6);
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
        return (
          <PublicListingMarker
            key={markerKey}
            position={[listing.latitude as number, listing.longitude as number]}
            label={markerLabel}
            active={active}
            showLabel={zoom >= LABEL_ZOOM_THRESHOLD}
            eventHandlers={{
              mouseover: () => setHoveredMarkerKey(markerKey),
              mouseout: () => setHoveredMarkerKey(null),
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
              <div className="min-w-52">
                <p className="mt-1 text-xs text-slate-600">
                  {[listing.address_line, listing.ward, listing.district, listing.city]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {group.length > 1 && (
                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    {group.length} tin đang dùng chung vị trí này
                  </p>
                )}
                <div className="mt-2 space-y-1.5">
                  {group.map((item) => (
                    <div
                      key={item.listing_id}
                      className="border-t border-slate-200 pt-2 first:border-0 first:pt-0"
                    >
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-600">
                        {formatRent(listingRent(item))} · {item.rooms[0]?.area_m2 ?? "—"} m² ·{" "}
                        {item.rooms.length} phòng trống
                      </p>
                      <Link
                        href={`/find-room/listing/${encodeURIComponent(item.slug)}`}
                        className="mt-1 inline-block text-xs font-semibold text-[#123b70]"
                      >
                        Xem chi tiết
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </Popup>
          </PublicListingMarker>
        );
      })}
    </MapContainer>
  );
}
