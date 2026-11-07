"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  LocateFixed,
  MapPin,
  Ruler,
  Users,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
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

function normalizeProvinceName(name: string): string {
  const normalized = name.replace(/^(tỉnh|thành phố)\s+/i, "").trim();
  return normalized.toLocaleLowerCase("vi-VN").includes("hồ chí minh")
    ? "Hồ Chí Minh"
    : normalized;
}

export function FeaturedPublicListings() {
  const t = useTranslations("public.featured");
  const locale = useLocale() as AppLocale;
  const provincesQuery = useAddressKitProvinces();
  const [city, setCity] = useState("");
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
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-[#fbfaf8] p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <label className="flex min-w-0 flex-1 flex-col gap-2 text-sm font-semibold text-slate-800 sm:max-w-md">
          <span>{t("locationLabel")}</span>
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-normal text-slate-800 transition outline-none focus-visible:border-[#123b70] focus-visible:ring-2 focus-visible:ring-[#123b70]/20"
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
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={isLocating}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#123b70] px-4 text-sm font-semibold text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-wait disabled:opacity-65"
          >
            <LocateFixed className="size-4" aria-hidden="true" />
            {isLocating ? t("locating") : t("useCurrentLocation")}
          </button>
          {position ? (
            <button
              type="button"
              onClick={clearCurrentLocation}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t("clearLocation")}
            </button>
          ) : null}
        </div>
        <div
          className="w-full text-xs leading-5 text-slate-600 sm:max-w-xs sm:text-right"
          aria-live="polite"
        >
          <p>
            {position ? t("nearbyMode") : city ? t("cityMode", { city }) : t("latestMode")}
          </p>
          {hasLocationError ? <p className="mt-1 text-amber-800">{locationMessage}</p> : null}
        </div>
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
  const pointerIntentRef = useRef(false);
  const hoveredRef = useRef(false);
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

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    hoveredRef.current = true;
    onExpand();
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    hoveredRef.current = false;
    if (!cardRef.current?.contains(document.activeElement)) onCollapse();
  };

  const handleFocus = () => {
    if (pointerIntentRef.current) {
      setIsFocused(false);
      return;
    }
    setIsFocused(true);
    onExpand();
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsFocused(false);
    if (!hoveredRef.current) onCollapse();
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
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDownCapture={() => {
        pointerIntentRef.current = true;
        setIsFocused(false);
      }}
      onPointerUpCapture={() => {
        pointerIntentRef.current = false;
      }}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      className={`group relative min-h-[19rem] overflow-hidden border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-[0_18px_35px_-24px_rgba(15,23,42,0.55)] md:h-full md:min-h-0 ${expanded ? "md:col-span-2 md:row-span-2 md:grid md:grid-cols-2" : "flex flex-col"}`}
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
          className={`mt-2 line-clamp-2 font-semibold text-slate-950 ${expanded ? "text-lg" : "text-base"}`}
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
              {t("viewDetails")} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
          {expanded ? (
            <Link
              href={href}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#123b70] transition hover:bg-slate-100 hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t("viewDetails")} <ArrowRight className="size-4" aria-hidden="true" />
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
