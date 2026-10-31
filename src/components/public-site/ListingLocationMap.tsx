"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { MapContainer, Popup, TileLayer, useMapEvents } from "react-leaflet";
import { PublicListingMarker } from "@/components/public-site/PublicListingMarker";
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

  if (listing.latitude == null || listing.longitude == null) return null;

  const position: [number, number] = [listing.latitude, listing.longitude];
  const address = [listing.address_line, listing.ward, listing.district, listing.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div>
      <div className="overflow-hidden border border-slate-200">
        <MapContainer
          center={position}
          zoom={17}
          scrollWheelZoom
          zoomAnimation
          markerZoomAnimation
          className="h-80 w-full bg-[#f1eee7]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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
      </div>
      <a
        href={`https://www.openstreetmap.org/?mlat=${listing.latitude}&mlon=${listing.longitude}#map=17/${listing.latitude}/${listing.longitude}`}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] underline underline-offset-4"
      >
        {t("openInOsm")} <ExternalLink className="size-3.5" />
      </a>
    </div>
  );
}
