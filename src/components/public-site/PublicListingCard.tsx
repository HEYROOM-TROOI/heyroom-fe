"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { MapPin } from "lucide-react";
import { FavoriteHeartButton } from "@/components/public-site/FavoriteHeartButton";
import { publicListingMediaUrl, type PublicProperty } from "@/lib/api/public-marketplace";
import { formatPublicListingRentParts } from "@/lib/public-listing-price";
import { formatPublicListingAddress } from "@/lib/public-listing-location";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

/** Raw API property_type values → catalog label keys (vi source of truth). */
export const PROPERTY_TYPE_LABEL_KEYS: Record<string, string> = {
  DORM: "propertyTypeDorm",
  MINI_APARTMENT: "propertyTypeMiniApartment",
  HOUSE: "propertyTypeHouse",
  OTHER: "propertyTypeOther",
};

/**
 * Listing card theo ngôn ngữ thị giác mẫu stay-listings (Airbnb-style):
 * ảnh bo góc nổi trên nội dung, không khung viền, meta line trên tiêu đề,
 * địa chỉ có pin, gạch ngăn nhỏ, giá đậm + thông tin phụ bên phải.
 * Dữ liệu vẫn 100% từ public listing API — không sao/discount/nightly rate.
 */
export function PublicListingCard({
  listing,
  saved,
  onHoverChange,
}: {
  listing: PublicProperty;
  saved: boolean;
  onHoverChange?: (listingId: string | null) => void;
}) {
  const t = useTranslations("public.listingCard");
  const locale = useLocale() as AppLocale;
  const cover =
    listing.media.find((media) => media.is_cover && media.mime_type.startsWith("image/")) ??
    listing.media.find((media) => media.mime_type.startsWith("image/"));
  const rent = formatPublicListingRentParts(listing, locale);
  const detailUrl = `/find-room/listing/${encodeURIComponent(listing.slug)}`;

  return (
    <article
      data-rumi="listing-card"
      onMouseEnter={() => onHoverChange?.(listing.listing_id)}
      onMouseLeave={() => onHoverChange?.(null)}
      onFocus={() => onHoverChange?.(listing.listing_id)}
      className="group flex h-full flex-col"
    >
      <div className="relative">
        <Link
          href={detailUrl}
          aria-label={t("detailAria", { title: listing.title })}
          className="relative block aspect-[12/10] overflow-hidden rounded-xl bg-[#e9e2d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          {cover ? (
            <Image
              src={publicListingMediaUrl(cover.url)}
              alt={t("imageAlt", { title: listing.title })}
              fill
              unoptimized
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-sm text-slate-500">
              {t("noImage")}
            </span>
          )}
        </Link>
        {/* Heart sits on the image but outside the link target: clicking it
            must never trigger the card link. */}
        <FavoriteHeartButton
          listingId={listing.listing_id}
          listingTitle={listing.title}
          saved={saved}
          className="absolute top-1.5 right-1.5"
        />
      </div>
      <Link
        href={detailUrl}
        className="mt-3 flex flex-1 flex-col gap-y-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        <span className="text-sm text-slate-500">
          {t(PROPERTY_TYPE_LABEL_KEYS[listing.property_type] ?? "propertyTypeOther")} ·{" "}
          {t("roomsAvailable", { count: listing.rooms.length })}
        </span>
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-[#123b70]">
          <span className="line-clamp-1">{listing.title}</span>
        </h3>
        <span className="flex items-center gap-x-1.5 text-sm text-slate-500">
          <MapPin className="mb-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {formatPublicListingAddress(listing.address_line, listing.ward, listing.city)}
          </span>
        </span>
        <span className="w-14 border-b border-slate-200" aria-hidden="true" />
        <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <span className="min-w-0">
            <span
              className={
                rent.unit
                  ? "text-2xl leading-tight font-bold tracking-tight text-[#123b70] tabular-nums"
                  : "text-base font-semibold text-[#123b70]"
              }
            >
              {rent.amount}
            </span>
            {rent.unit && (
              <>
                {" "}
                <span className="text-xs font-medium whitespace-nowrap text-slate-600">
                  {rent.unit}
                </span>
              </>
            )}
          </span>
          {listing.rooms[0]?.area_m2 ? (
            <span className="text-sm whitespace-nowrap text-slate-500">
              {listing.rooms[0].area_m2} m²
            </span>
          ) : null}
        </span>
      </Link>
    </article>
  );
}
