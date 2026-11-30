"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  LayoutGrid,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Ruler,
  Users,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState, type FocusEvent } from "react";
import {
  publicListingMediaUrl,
  usePublicListingRecommendations,
} from "@/lib/api/public-marketplace";
import { formatPublicListingRentRange } from "@/lib/public-listing-price";
import { useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { Link } from "@/i18n/navigation";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import type { AppLocale } from "@/i18n/routing";

type GeoPoint = { latitude: number; longitude: number };

const HomeRentalMapCanvas = dynamic(() => import("./HomeRentalMapCanvas"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-[#e8eff3]" aria-hidden="true" />,
});

function hasValidCoordinates(listing: PublicProperty): boolean {
  return (
    listing.latitude != null &&
    listing.longitude != null &&
    Number.isFinite(listing.latitude) &&
    Number.isFinite(listing.longitude) &&
    listing.latitude >= -90 &&
    listing.latitude <= 90 &&
    listing.longitude >= -180 &&
    listing.longitude <= 180
  );
}

function normalizeProvinceName(name: string): string {
  const normalized = name.replace(/^(tỉnh|thành phố)\s+/i, "").trim();
  return normalized.toLocaleLowerCase("vi-VN").includes("hồ chí minh")
    ? "Hồ Chí Minh"
    : normalized;
}

export function FeaturedPublicListings() {
  const t = useTranslations("public.featured");
  const mapText = useTranslations("public.findRoom.map");
  const locale = useLocale() as AppLocale;
  const provincesQuery = useAddressKitProvinces();
  const [city, setCity] = useState("");
  const [view, setView] = useState<"grid" | "map">("grid");
  const [position, setPosition] = useState<GeoPoint | null>(null);
  const [activeListingId, setActiveListingId] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<"denied" | "unavailable" | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const requestBody = useMemo(
    () => ({
      limit: 12,
      ...(city ? { city } : {}),
      ...(position ?? {}),
    }),
    [city, position],
  );
  const query = usePublicListingRecommendations(requestBody);
  const listings = query.data?.data?.rows ?? [];
  const locatedListings = listings.filter(hasValidCoordinates);
  const provinces = provincesQuery.data ?? [];

  const useCurrentLocation = useCallback(() => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("unavailable");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setLocationError(null);
        setIsLocating(false);
      },
      (error) => {
        setLocationError(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable");
        setIsLocating(false);
      },
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 10_000 },
    );
  }, []);

  const clearCurrentLocation = useCallback(() => {
    setPosition(null);
    setLocationError(null);
  }, []);

  const hasLocationError = locationError !== null;
  const locationMessage =
    locationError === "denied" ? t("locationDenied") : t("locationUnavailable");

  return (
    <div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block sm:w-64">
            <span className="sr-only">{t("locationLabel")}</span>
            <MapPin
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#123b70]"
              aria-hidden="true"
            />
            <select
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="h-12 w-full appearance-none rounded-full border border-slate-200 bg-white pr-10 pl-10 text-sm font-medium text-slate-800 shadow-sm transition outline-none hover:border-slate-300 focus-visible:border-[#123b70] focus-visible:ring-2 focus-visible:ring-[#123b70]/20"
            >
              <option value="">{t("allCities")}</option>
              {provinces.map((province) => {
                const value = normalizeProvinceName(province.name);
                return (
                  <option key={province.code} value={value}>
                    {province.name}
                  </option>
                );
              })}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </label>
          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={isLocating}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#123b70]/25 bg-[#eef4fb] px-5 text-sm font-semibold text-[#123b70] transition hover:bg-[#e1ecf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-wait disabled:opacity-65"
          >
            <LocateFixed className="size-4" aria-hidden="true" />
            {isLocating ? t("locating") : t("useCurrentLocation")}
          </button>
          {position ? (
            <button
              type="button"
              onClick={clearCurrentLocation}
              className="inline-flex h-12 items-center justify-center rounded-full px-3 text-sm font-semibold text-slate-600 transition hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t("clearLocation")}
            </button>
          ) : null}
        </div>
        <div
          role="group"
          aria-label={t("viewToggleAria")}
          className="inline-flex h-12 self-start rounded-full bg-slate-100 p-1 sm:self-auto"
        >
          {(
            [
              ["grid", LayoutGrid, t("viewGrid")],
              ["map", MapIcon, t("viewMap")],
            ] as const
          ).map(([mode, Icon, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={view === mode}
              onClick={() => setView(mode)}
              className={`inline-flex items-center gap-2 rounded-full px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] ${view === mode ? "bg-white text-[#123b70] shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 text-sm text-slate-500" aria-live="polite">
        <p>{position ? t("nearbyMode") : city ? t("cityMode", { city }) : t("latestMode")}</p>
        {hasLocationError ? <p className="mt-1 text-amber-800">{locationMessage}</p> : null}
      </div>

      {query.isLoading ? (
        <div
          className="mt-8 grid grid-cols-1 gap-4 md:auto-rows-[17rem] md:grid-cols-2 lg:auto-rows-[18rem] lg:grid-cols-3 xl:auto-rows-[18rem] xl:grid-cols-4"
          aria-label={t("loadingAria")}
          aria-busy="true"
        >
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="animate-pulse border border-slate-200 bg-white">
              <div className="h-32 bg-slate-200" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-2/5 bg-slate-200" />
                <div className="h-5 w-4/5 bg-slate-200" />
                <div className="h-4 w-1/2 bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <div
          role="alert"
          className="mt-8 border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
        >
          {t("loadError")}{" "}
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold underline"
          >
            {t("retry")}
          </button>
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-8 border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <p className="font-semibold text-slate-900">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-slate-600">
            {city || position ? t("emptyAreaHint") : t("emptyHint")}
          </p>
        </div>
      ) : view === "map" ? (
        <div className="mt-8 h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-[#e8eff3] lg:h-[520px]">
          {locatedListings.length ? (
            <HomeRentalMapCanvas listings={locatedListings} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#f4f7f9] px-6 text-center">
              <MapPin className="size-6 text-[#b85e15]" aria-hidden="true" />
              <p role="status" className="max-w-sm text-sm leading-6 text-slate-600">
                {mapText("noCoordinates")}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 md:auto-rows-[17rem] md:grid-cols-2 lg:auto-rows-[18rem] lg:grid-cols-3 xl:auto-rows-[18rem] xl:grid-cols-4">
          {listings.map((listing) => (
            <NearbyListingCard
              key={listing.listing_id}
              listing={listing}
              locale={locale}
              expanded={activeListingId === listing.listing_id}
              onExpand={() => setActiveListingId(listing.listing_id)}
              onCollapse={() =>
                setActiveListingId((current) =>
                  current === listing.listing_id ? null : current,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NearbyListingCard({
  listing,
  locale,
  expanded,
  onExpand,
  onCollapse,
}: {
  listing: PublicProperty;
  locale: AppLocale;
  expanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
}) {
  const t = useTranslations("public.featured");
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const images = useMemo(
    () => listing.media.filter((media) => media.mime_type.startsWith("image/")),
    [listing.media],
  );
  const [imageIndex, setImageIndex] = useState(() => {
    const coverIndex = images.findIndex((media) => media.is_cover);
    return coverIndex >= 0 ? coverIndex : 0;
  });
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const isInView = useInView(cardRef, { amount: 0.25, once: false });
  const activeImage = images[imageIndex] ?? images[0];
  const href = `/find-room/listing/${encodeURIComponent(listing.slug)}`;
  const galleryReady = expanded && images.length > 1;

  useEffect(() => {
    if (!galleryReady || !isInView || reducedMotion || isFocused) return;
    const timer = window.setInterval(() => {
      setImageIndex((current) => (current + 1) % images.length);
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [galleryReady, images.length, isFocused, isInView, reducedMotion]);

  const changeImage = useCallback(
    (direction: -1 | 1) => {
      setImageIndex((current) => (current + direction + images.length) % images.length);
    },
    [images.length],
  );

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsFocused(false);
  };

  const imageIsUsable = activeImage && !failedImages.has(activeImage.id);
  const transition = reducedMotion
    ? { layout: { duration: 0 } }
    : { layout: { type: "spring" as const, stiffness: 280, damping: 32 } };

  return (
    <motion.article
      ref={cardRef}
      layout
      transition={transition}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={handleBlur}
      className={`group relative min-h-[19rem] overflow-hidden border border-slate-200 bg-white transition-[translate,box-shadow,border-color] duration-300 ease-out focus-within:border-slate-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_22px_40px_-28px_rgba(18,59,112,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:h-full md:min-h-0 ${expanded ? "md:col-span-2 md:row-span-2 md:grid md:grid-cols-2" : "flex flex-col"}`}
      aria-label={expanded ? t("detailsAria", { title: listing.title }) : listing.title}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-[#e9e2d6] md:min-h-0 ${expanded ? "h-48 md:h-full" : "h-36 md:h-36"}`}
      >
        {imageIsUsable ? (
          <Image
            key={activeImage.id}
            src={publicListingMediaUrl(activeImage.url)}
            alt={t("imageAlt", { title: listing.title })}
            fill
            unoptimized
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-opacity duration-500"
            onError={() => setFailedImages((current) => new Set(current).add(activeImage.id))}
          />
        ) : (
          <div className="flex h-full min-h-36 items-center justify-center text-sm text-slate-500">
            {t("noImage")}
          </div>
        )}

        {expanded && images.length > 1 ? (
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={t("previousImage")}
              onClick={() => changeImage(-1)}
              className="inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <span
              className="rounded-full bg-slate-950/70 px-3 py-1 text-xs font-medium text-white"
              aria-live="polite"
            >
              {t("imageCounter", { current: imageIndex + 1, total: images.length })}
            </span>
            <button
              type="button"
              aria-label={t("nextImage")}
              onClick={() => changeImage(1)}
              className="inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <div
        className={`flex min-w-0 flex-col p-4 ${expanded ? "flex-1 md:min-h-0 md:overflow-y-auto md:p-5" : "flex-1"}`}
      >
        <p className="flex items-center gap-1.5 truncate text-xs text-slate-500">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          {[listing.district, listing.city].filter(Boolean).join(", ")}
        </p>
        <h3
          className={`mt-2 line-clamp-2 font-semibold text-slate-950 transition-colors duration-300 group-hover:text-[#123b70] ${expanded ? "text-lg" : "text-base"}`}
        >
          {listing.title}
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          {t("roomsAvailable", { count: listing.rooms.length })}
        </p>
        <p className="mt-3 text-sm font-semibold text-[#123b70]">
          {formatPublicListingRentRange(listing, locale)}
        </p>

        {expanded ? (
          <div
            id={`listing-details-${listing.listing_id}`}
            className="mt-4 border-t border-slate-200 pt-4"
          >
            <p className="line-clamp-3 text-sm leading-6 text-slate-600">
              {listing.description?.trim() || t("descriptionFallback")}
            </p>
            {listing.available_from ? (
              <p className="mt-3 text-xs font-medium text-slate-700">
                {t("availableFrom", {
                  date: formatAvailableDate(listing.available_from, locale),
                })}
              </p>
            ) : null}
            {listing.rooms.length ? (
              <div className="mt-4">
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <DoorOpen className="size-4" aria-hidden="true" /> {t("roomDetails")}
                </p>
                <ul className="mt-2 space-y-2">
                  {listing.rooms.slice(0, 3).map((room) => (
                    <li key={room.id} className="rounded-xl bg-slate-50 px-3 py-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 truncate text-sm font-semibold text-slate-900">
                          {room.name}
                        </p>
                        <p className="shrink-0 text-xs font-semibold text-[#123b70]">
                          {formatMoney(room.monthly_rent, locale)} / {t("month")}
                        </p>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5" aria-hidden="true" />
                          {t("roomCapacity", { count: room.capacity })}
                        </span>
                        {room.area_m2 !== null ? (
                          <span className="inline-flex items-center gap-1">
                            <Ruler className="size-3.5" aria-hidden="true" />
                            {t("roomArea", { area: room.area_m2 })}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
                {listing.rooms.length > 3 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    {t("moreRooms", { count: listing.rooms.length - 3 })}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={expanded ? `listing-details-${listing.listing_id}` : undefined}
            onClick={() => {
              if (expanded) onCollapse();
              else onExpand();
            }}
            className="inline-flex min-h-9 items-center rounded-lg px-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            {expanded ? t("closeDetails") : t("expandDetails")}
          </button>
          {!expanded ? (
            <Link
              href={href}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#123b70] transition hover:bg-slate-100 hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t("viewDetails")}{" "}
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          ) : null}
          {expanded ? (
            <Link
              href={href}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#123b70] transition hover:bg-slate-100 hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t("viewDetails")}{" "}
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

function formatMoney(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

function formatAvailableDate(value: string, locale: AppLocale): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    dateStyle: "medium",
  }).format(date);
}
