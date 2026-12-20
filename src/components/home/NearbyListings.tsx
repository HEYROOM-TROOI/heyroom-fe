"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LocateFixed, X } from "lucide-react";
import { useNearbyListings } from "@/lib/api/public-marketplace";
import { shortCityName } from "@/lib/home/facets";
import { distanceKm, type GeoPoint } from "@/lib/home/distance";
import { ListingRow, ROW_SIZE } from "./ListingRow";

type LocateError = "denied" | "unavailable";

/** Asks the browser for the position only when the visitor presses the button. */
export function useCurrentPosition() {
  const [position, setPosition] = useState<GeoPoint | null>(null);
  const [error, setError] = useState<LocateError | null>(null);
  const [locating, setLocating] = useState(false);

  const locate = () => {
    setError(null);
    if (!navigator.geolocation) return setError("unavailable");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setLocating(false);
      },
      (failure) => {
        setError(failure.code === failure.PERMISSION_DENIED ? "denied" : "unavailable");
        setLocating(false);
      },
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 10_000 },
    );
  };
  return { position, error, locating, locate, clear: () => setPosition(null) };
}

export function NearbyButton({
  locating,
  onClick,
}: {
  locating: boolean;
  onClick: () => void;
}) {
  const t = useTranslations("public.homeListings");
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locating}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0b2545] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-wait disabled:opacity-70"
    >
      <LocateFixed className="size-4" aria-hidden="true" />
      {locating ? t("locating") : t("nearMe")}
    </button>
  );
}

export function NearbyGroup({
  position,
  onClear,
}: {
  position: GeoPoint;
  onClear: () => void;
}) {
  const t = useTranslations("public.homeListings");
  const locale = useLocale();
  const query = useNearbyListings({ ...position, limit: ROW_SIZE });
  const listings = query.data?.data?.rows ?? [];
  const city = shortCityName(listings[0]?.city ?? "");

  const distanceOf = (listing: (typeof listings)[number]) => {
    if (listing.latitude == null || listing.longitude == null) return null;
    const km = distanceKm(position, {
      latitude: listing.latitude,
      longitude: listing.longitude,
    });
    return km < 1
      ? t("distanceM", { value: Math.max(50, Math.round((km * 1000) / 50) * 50) })
      : t("distanceKm", {
          value: km.toLocaleString(locale, { maximumFractionDigits: km < 10 ? 1 : 0 }),
        });
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-[-0.02em] text-slate-950 sm:text-2xl">
          {t("nearTitle")}
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-sm font-semibold text-slate-600 hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
        >
          <X className="size-4" aria-hidden="true" />
          {t("nearClear")}
        </button>
      </div>
      {query.isError ? (
        <p role="alert" className="mt-5 rounded-2xl bg-rose-50 p-5 text-sm text-rose-900">
          {t("loadError")}{" "}
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold underline"
          >
            {t("retry")}
          </button>
        </p>
      ) : query.isSuccess && listings.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
          {t("nearEmpty")}
        </p>
      ) : (
        <ListingRow
          listings={listings}
          loading={query.isPending}
          label={t("nearTitle")}
          // The exact position stays out of the URL; the nearest listing's city is close enough.
          seeAllHref={`/find-room${city ? `?city=${encodeURIComponent(city)}` : ""}`}
          distanceOf={distanceOf}
        />
      )}
    </div>
  );
}
