"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { MapContainer, Popup, useMapEvents } from "react-leaflet";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
import { formatPublicListingAddress } from "@/lib/public-listing-location";
import { getGoogleMapsSearchUrl, hasVietmapTilemapKey } from "@/lib/maps/map-links";
import { VietmapVectorLayer } from "@/components/maps/VietmapVectorLayer";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import "leaflet/dist/leaflet.css";

const LABEL_ZOOM_THRESHOLD = 13;

function ZoomLevel({ onChange }: { onChange: (zoom: number) => void }) {
  useMapEvents({
    zoomend: (event) => onChange(event.target.getZoom()),
  });
  return null;
}

export default function ListingLocationMap({ listing }: { listing: PublicProperty }) {
  const t = useTranslations("public.locationMap");
  const [zoom, setZoom] = useState(17);
  const [mapUnavailable, setMapUnavailable] = useState(!hasVietmapTilemapKey);

  if (listing.latitude == null || listing.longitude == null) return null;

  const position: [number, number] = [listing.latitude, listing.longitude];
  const address = formatPublicListingAddress(
    listing.address_line,
    listing.ward,
    listing.district,
    listing.city,
  );

  return (
    <div>
      <div className="relative overflow-hidden border border-slate-200">
        <MapContainer
          center={position}
          zoom={17}
          minZoom={1}
          scrollWheelZoom
          zoomAnimation
          markerZoomAnimation
          maxBounds={[
            [180, -Infinity],
            [-180, Infinity],
          ]}
          maxBoundsViscosity={1}
          className="h-80 w-full bg-[#f1eee7]"
        >
          <VietmapVectorLayer
            onTileError={() => setMapUnavailable(true)}
            onTileLoad={() => setMapUnavailable(false)}
          />
          <ZoomLevel onChange={setZoom} />
          <PublicListingMarker
            position={position}
            label={listing.title}
            active
            showLabel={zoom >= LABEL_ZOOM_THRESHOLD}
          >
            <Popup>
              <div className="min-w-52">
                <p className="font-semibold text-slate-900">{listing.title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">{address}</p>
              </div>
            </Popup>
          </PublicListingMarker>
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
      <a
        href={getGoogleMapsSearchUrl(listing.latitude, listing.longitude)}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] underline underline-offset-4"
      >
        {t("openInGoogleMaps")} <ExternalLink className="size-3.5" />
      </a>
    </div>
  );
}
