"use client";

import { useEffect } from "react";
import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { TrackAsiaCanvas, useTrackAsiaMap } from "@/components/maps/TrackAsiaCanvas";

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
  const map = useTrackAsiaMap();

  useEffect(() => {
    if (latitude == null || longitude == null) return;
    const current = map.getCenter();
    if (
      Math.abs(current.lat - latitude) < 0.000001 &&
      Math.abs(current.lng - longitude) < 0.000001
    )
      return;
    map.jumpTo({ center: [longitude, latitude], zoom: 17 });
  }, [latitude, longitude, map]);

  return null;
}

function MapCenterListener({
  latitude,
  longitude,
  disabled,
  onChange,
}: PropertyLocationMapProps) {
  const map = useTrackAsiaMap();
  useEffect(() => {
    const handleMoveEnd = () => {
      if (disabled) return;
      const center = map.getCenter();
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
    };
    map.on("moveend", handleMoveEnd);
    return () => {
      map.off("moveend", handleMoveEnd);
    };
  }, [disabled, latitude, longitude, map, onChange]);
  return null;
}

export default function PropertyLocationMap(props: PropertyLocationMapProps) {
  const t = useTranslations("common.components.locationPicker");
  const initial =
    props.latitude != null && props.longitude != null
      ? { latitude: props.latitude, longitude: props.longitude }
      : DEFAULT_LOCATION;

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200">
      <TrackAsiaCanvas
        options={{
          center: [initial.longitude, initial.latitude],
          zoom: props.latitude != null ? 17 : 13,
          minZoom: 1,
          interactive: !props.disabled,
          dragRotate: false,
          pitchWithRotate: false,
        }}
        className="h-[360px] w-full bg-slate-100"
        unavailableLabel={t("mapUnavailable")}
      >
        <MapPositionSync latitude={props.latitude} longitude={props.longitude} />
        <MapCenterListener {...props} />
      </TrackAsiaCanvas>
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-[500] -translate-x-1/2 -translate-y-full drop-shadow-md">
        <MapPin className="size-9 fill-[#b85e15] text-white" aria-hidden="true" />
      </div>
    </div>
  );
}
