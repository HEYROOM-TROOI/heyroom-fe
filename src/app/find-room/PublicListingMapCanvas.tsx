"use client";

import { useEffect, useMemo } from "react";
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
      map.flyTo([selected.latitude, selected.longitude], 17, { duration: 0.5 });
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
  onSelect,
}: {
  listings: PublicProperty[];
  selectedId: string | null;
  onSelect: (listingId: string) => void;
}) {
  const router = useRouter();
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
      className="h-[420px] w-full bg-[#f1eee7]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapViewport listings={listings} selected={selected} />
      {markerGroups.map((group) => {
        const listing = group[0];
        const active = group.some((item) => item.listing_id === selectedId);
        return (
          <CircleMarker
            key={`${listing.latitude}:${listing.longitude}`}
            center={[listing.latitude as number, listing.longitude as number]}
            radius={(active ? 11 : 8) + Math.min(group.length - 1, 4)}
            pathOptions={{
              color: active ? "#123b70" : "#9a4b11",
              fillColor: active ? "#123b70" : "#b85e15",
              fillOpacity: 0.9,
              weight: active ? 4 : 2,
            }}
            eventHandlers={{
              click: () => {
                onSelect(
                  group.find((item) => item.listing_id === selectedId)?.listing_id ??
                    listing.listing_id,
                );
                if (group.length === 1) {
                  router.push(`/find-room/listing/${encodeURIComponent(listing.slug)}`);
                }
              },
            }}
          >
            <Tooltip permanent direction="top" offset={[0, -10]} opacity={1}>
              <span className="font-semibold text-slate-900">{listing.name}</span>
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
