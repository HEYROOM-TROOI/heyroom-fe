"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";

const PropertyLocationMap = dynamic(() => import("./PropertyLocationMap"), {
  ssr: false,
  loading: () => <div className="h-[360px] animate-pulse rounded-xl bg-slate-100" />,
});

interface PropertyLocationPickerProps {
  latitude?: number | null;
  longitude?: number | null;
  disabled?: boolean;
  onChange: (location: { latitude: number; longitude: number }) => void;
}

export function PropertyLocationPicker({
  latitude,
  longitude,
  disabled,
  onChange,
}: PropertyLocationPickerProps) {
  const requestedInitialLocation = useRef(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const locateUser = useCallback(() => {
    if (disabled || !navigator.geolocation) {
      if (!navigator.geolocation) setLocationError("Trình duyệt không hỗ trợ lấy vị trí.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      () => {
        setLocationError("Không lấy được vị trí hiện tại. Bạn có thể kéo bản đồ để chọn.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, [disabled, onChange]);

  useEffect(() => {
    if (disabled || latitude != null || longitude != null || requestedInitialLocation.current)
      return;
    requestedInitialLocation.current = true;
    locateUser();
  }, [disabled, latitude, locateUser, longitude]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Vị trí trên bản đồ</p>
          <p className="mt-1 text-xs text-slate-500">
            Kéo bản đồ để ghim chính xác nơi cho thuê. Tọa độ là điểm nằm giữa bản đồ.
          </p>
        </div>
        {!disabled ? (
          <Button
            type="button"
            variant="outline"
            loading={locating}
            leftIcon={<LocateFixed className="size-4" />}
            onClick={locateUser}
          >
            Vị trí hiện tại
          </Button>
        ) : null}
      </div>
      <PropertyLocationMap
        latitude={latitude}
        longitude={longitude}
        disabled={disabled}
        onChange={onChange}
      />
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
        <span>Vĩ độ: {latitude?.toFixed(6) ?? "Chưa chọn"}</span>
        <span>Kinh độ: {longitude?.toFixed(6) ?? "Chưa chọn"}</span>
      </div>
      {locationError ? <p className="text-xs text-amber-700">{locationError}</p> : null}
    </div>
  );
}
