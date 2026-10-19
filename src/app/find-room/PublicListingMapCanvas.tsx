"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import "leaflet/dist/leaflet.css";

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
      map.setView([selected.latitude, selected.longitude], 17, { animate: false });
      return;
    }
    const bounds = listings.map(
      (listing) =>
        [listing.latitude as number, listing.longitude as number] as [number, number],
    );
    if (bounds.length === 1) map.setView(bounds[0], 17);
    else if (bounds.length > 1) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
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
      zoomAnimation={false}
      fadeAnimation={false}
      className="h-[420px] w-full bg-[#f1eee7]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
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
          <CircleMarker
            key={markerKey}
            center={[listing.latitude as number, listing.longitude as number]}
            radius={9 + Math.min(group.length - 1, 3)}
            pathOptions={{
              color: active ? "#123b70" : "#9a4b11",
              fillColor: active ? "#123b70" : "#b85e15",
              fillOpacity: 0.9,
              weight: active ? 4 : 2,
            }}
            eventHandlers={{
              mouseover: () => setHoveredMarkerKey(markerKey),
              mouseout: () => setHoveredMarkerKey(null),
              click: () => {
                const targetListing = linkedListing ?? listing;
                onSelect(targetListing.listing_id);
                if (group.length === 1) {
                  router.push(`/find-room/listing/${encodeURIComponent(targetListing.slug)}`);
                }
              },
            }}
          >
            <Tooltip permanent direction="top" offset={[0, -10]} opacity={1}>
              <span
                className={active ? "font-bold text-[#123b70]" : "font-medium text-slate-700"}
              >
                {markerLabel}
              </span>
            </Tooltip>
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
                    <Link
                      key={item.listing_id}
                      href={`/find-room/listing/${encodeURIComponent(item.slug)}`}
                      className="block text-sm font-semibold text-[#123b70]"
                    >
                      {item.title}
                    </Link>
                  ))}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
