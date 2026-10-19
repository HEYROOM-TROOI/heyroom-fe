"use client";

import { useEffect } from "react";
import { MapPin } from "lucide-react";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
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
  const initial =
    props.latitude != null && props.longitude != null
      ? { latitude: props.latitude, longitude: props.longitude }
      : DEFAULT_LOCATION;

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200">
      <MapContainer
        center={[initial.latitude, initial.longitude]}
        zoom={props.latitude != null ? 17 : 13}
        scrollWheelZoom={!props.disabled}
        dragging={!props.disabled}
        doubleClickZoom={!props.disabled}
        touchZoom={!props.disabled}
        className="h-[360px] w-full bg-slate-100"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapPositionSync latitude={props.latitude} longitude={props.longitude} />
        <MapCenterListener {...props} />
      </MapContainer>
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-[500] -translate-x-1/2 -translate-y-full drop-shadow-md">
        <MapPin className="size-9 fill-[#b85e15] text-white" aria-hidden="true" />
      </div>
    </div>
  );
}
