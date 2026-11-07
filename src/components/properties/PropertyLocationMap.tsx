"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { MapContainer, useMap, useMapEvents } from "react-leaflet";
import { hasVietmapTilemapKey } from "@/lib/maps/map-links";
import { VietmapVectorLayer } from "@/components/maps/VietmapVectorLayer";
import "leaflet/dist/leaflet.css";

const DEFAULT_LOCATION = { latitude: 10.7769, longitude: 106.7009 };

interface PropertyLocationMapProps {
  latitude?: number | null;
  longitude?: number | null;
  disabled?: boolean;
  onChange: (location: { latitude: number; longitude: number }) => void;
}

function MapPositionSync({
  latitude,
  longitude,
}: Pick<PropertyLocationMapProps, "latitude" | "longitude">) {
  const map = useMap();

  useEffect(() => {
    if (latitude == null || longitude == null) return;
    const current = map.getCenter();
    if (
      Math.abs(current.lat - latitude) < 0.000001 &&
      Math.abs(current.lng - longitude) < 0.000001
    )
      return;
    map.flyTo([latitude, longitude], 17, { duration: 0.5 });
  }, [latitude, longitude, map]);

  return null;
}

function MapCenterListener({
  latitude,
  longitude,
  disabled,
  onChange,
}: PropertyLocationMapProps) {
  useMapEvents({
    moveend(event) {
      if (disabled) return;
      const center = event.target.getCenter();
      if (
        latitude != null &&
        longitude != null &&
        Math.abs(center.lat - latitude) < 0.000001 &&
        Math.abs(center.lng - longitude) < 0.000001
      )
        return;
      onChange({
        latitude: Number(center.lat.toFixed(6)),
        longitude: Number(center.lng.toFixed(6)),
      });
    },
  });
  return null;
}

export default function PropertyLocationMap(props: PropertyLocationMapProps) {
  const t = useTranslations("common.components.locationPicker");
  const [mapUnavailable, setMapUnavailable] = useState(!hasVietmapTilemapKey);
  const initial =
    props.latitude != null && props.longitude != null
      ? { latitude: props.latitude, longitude: props.longitude }
      : DEFAULT_LOCATION;

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200">
      <MapContainer
        center={[initial.latitude, initial.longitude]}
        zoom={props.latitude != null ? 17 : 13}
        minZoom={1}
        maxBounds={[
          [180, -Infinity],
          [-180, Infinity],
        ]}
        maxBoundsViscosity={1}
        scrollWheelZoom={!props.disabled}
        dragging={!props.disabled}
        doubleClickZoom={!props.disabled}
        touchZoom={!props.disabled}
        className="h-[360px] w-full bg-slate-100"
      >
        <VietmapVectorLayer
          onTileError={() => setMapUnavailable(true)}
          onTileLoad={() => setMapUnavailable(false)}
        />
        <MapPositionSync latitude={props.latitude} longitude={props.longitude} />
        <MapCenterListener {...props} />
      </MapContainer>
      {mapUnavailable ? (
        <div
          className="pointer-events-none absolute inset-x-3 top-3 z-[1000] rounded-md bg-white/95 px-3 py-2 text-center text-xs text-amber-800 shadow"
          role="status"
        >
          {t("mapUnavailable")}
        </div>
      ) : null}
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-[500] -translate-x-1/2 -translate-y-full drop-shadow-md">
        <MapPin className="size-9 fill-[#b85e15] text-white" aria-hidden="true" />
      </div>
    </div>
  );
}
