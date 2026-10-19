"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import type { PublicProperty } from "@/lib/api/public-marketplace";

const VIETNAM_MAP =
  "https://www.openstreetmap.org/export/embed.html?bbox=102.1%2C8.1%2C109.5%2C23.5&layer=mapnik";

function mapUrl(listing?: PublicProperty): string {
  if (listing?.latitude == null || listing.longitude == null) return VIETNAM_MAP;
  const latitude = listing.latitude;
  const longitude = listing.longitude;
  const delta = 0.012;
  const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta]
    .map(String)
    .join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}

export function ListingMap({ listings }: { listings: PublicProperty[] }) {
  const locatedListings = useMemo(
    () => listings.filter((listing) => listing.latitude != null && listing.longitude != null),
    [listings],
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    locatedListings[0]?.listing_id ?? null,
  );

  const selected =
    locatedListings.find((listing) => listing.listing_id === selectedId) ?? locatedListings[0];
  const effectiveSelectedId = selected?.listing_id ?? null;

  return (
    <section
      id="find-room-map"
      aria-label="Bản đồ nơi cho thuê"
      className="border-b border-[#e8e2d8] bg-white"
    >
      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-10">
        <div>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900">Nơi cho thuê trên bản đồ</h2>
              <p className="mt-1 text-sm text-slate-600">
                Chọn một kết quả để xem đúng vị trí.
              </p>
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
          <iframe
            key={selected?.listing_id ?? "vietnam"}
            title={selected ? `Bản đồ ${selected.title}` : "Bản đồ Việt Nam"}
            src={mapUrl(selected)}
            className="h-[420px] w-full border border-slate-200 bg-[#f1eee7]"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>

        <div className="max-h-[477px] overflow-y-auto border border-slate-200 bg-[#faf9f6] p-3">
          {locatedListings.length ? (
            <ul className="space-y-2">
              {locatedListings.map((listing) => {
                const active = listing.listing_id === effectiveSelectedId;
                return (
                  <li key={listing.listing_id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(listing.listing_id)}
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
            <p className="p-3 text-sm text-slate-500">
              Các tin trong trang này chưa có tọa độ công khai.
            </p>
          )}
          {selected && (
            <div className="mt-3 flex flex-wrap gap-3 border-t border-slate-200 pt-3 text-sm font-semibold text-[#123b70]">
              <Link href={`/find-room/listing/${encodeURIComponent(selected.slug)}`}>
                Xem chi tiết
              </Link>
              <a
                href={`https://www.openstreetmap.org/?mlat=${selected.latitude}&mlon=${selected.longitude}#map=17/${selected.latitude}/${selected.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                Mở bản đồ <ExternalLink className="inline size-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
