"use client";

import {
  Ban,
  Camera,
  ExternalLink,
  EyeOff,
  ImageOff,
  MapPin,
  MapPinOff,
  Megaphone,
  Pencil,
  RotateCcw,
  Video,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { isVideoMedia, type ManagedPropertyListing } from "@/lib/api/property-listings";
import { publicListingMediaUrl } from "@/lib/api/public-marketplace";
import { listingSteps } from "@/lib/listing-steps";
import { formatPublicListingRentParts } from "@/lib/public-listing-price";
import { ListingStatusBadge } from "./ListingStatusBadge";
import { RemovedNotice } from "./RemovedNotice";

interface ListingRowProps {
  listing: ManagedPropertyListing;
  admin: boolean;
  pending: boolean;
  onVisibility: () => void;
  onModerate: () => void;
}

/** One listing: what visitors see of it, what it still lacks and what the landlord can do. */
export function ListingRow({
  listing,
  admin,
  pending,
  onVisibility,
  onModerate,
}: ListingRowProps) {
  const t = useTranslations("properties.propertyListings");
  const tm = useTranslations("moderation");
  const locale = useLocale() as AppLocale;
  const editHref = `/property-listings/${listing.id}/edit`;
  const cover = listing.media.find((item) => !isVideoMedia(item));
  const videos = listing.media.filter(isVideoMedia).length;
  const photos = listing.media.length - videos;
  const missing = listingSteps(listing).filter((step) => !step.done);
  const rent = formatPublicListingRentParts(
    { rooms: [], monthly_rent: listing.monthly_rent },
    locale,
  );
  const published = listing.status === "PUBLISHED";
  const image = cover ? (
    // eslint-disable-next-line @next/next/no-img-element -- private file served by our API
    <img
      src={publicListingMediaUrl(cover.url)}
      alt=""
      loading="lazy"
      className="size-full object-cover"
    />
  ) : (
    <span className="flex h-full flex-col items-center justify-center gap-2 text-sm text-slate-500">
      <ImageOff className="size-6" aria-hidden />
      {t("page.noPhoto")}
    </span>
  );
  const frame =
    "relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-slate-100 sm:w-56";

  return (
    <article className="flex flex-col gap-4 p-4 sm:flex-row sm:gap-6 sm:p-6">
      {admin ? (
        <div className={frame}>{image}</div>
      ) : (
        <Link href={editHref} tabIndex={-1} aria-hidden className={frame}>
          {image}
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <ListingStatusBadge listing={listing} />
          {listing.latitude == null || listing.longitude == null ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <MapPinOff className="size-3.5" aria-hidden />
              {t("page.mapMissing")}
            </span>
          ) : null}
        </div>
        <h2 className="mt-2 text-lg leading-snug font-semibold text-slate-950">
          {admin ? (
            listing.title
          ) : (
            <Link href={editHref} className="hover:text-brand-navy hover:underline">
              {listing.title}
            </Link>
          )}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {[listing.room_name, listing.property_name].filter(Boolean).join(" · ")}
        </p>
        {admin && listing.owner_name ? (
          <p className="mt-1 text-sm text-slate-600">
            {tm("listing.ownerLine", { name: listing.owner_name })}
          </p>
        ) : null}
        <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-500">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
          {listing.address || t("page.noAddress")}
        </p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-brand-navy text-lg font-bold tabular-nums">{rent.amount}</span>
          <span className="text-sm text-slate-600">
            {[rent.unit, listing.area_m2 ? `${listing.area_m2} m²` : null]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Camera className="size-4" aria-hidden />
            {t("page.photoCount", { count: photos })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Video className="size-4" aria-hidden />
            {t("page.videoCount", { count: videos })}
          </span>
          {listing.room_name ? null : (
            <span>
              {t("page.vacancySummary", {
                vacant: listing.vacant_room_count,
                visible: listing.public_room_count,
              })}
            </span>
          )}
        </div>
        {!admin && missing.length > 0 && (
          <p className="mt-2 text-sm text-slate-600">
            {t("steps.suggest")}{" "}
            <span className="font-medium text-slate-800">
              {missing.map((step) => t(`steps.short.${step.key}`)).join(", ")}
            </span>
          </p>
        )}
        {listing.removed_at ? (
          <div className="mt-3">
            <RemovedNotice listing={listing} />
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 sm:w-44 sm:flex-col sm:flex-nowrap">
        {admin ? (
          (listing.removed_at || published) && (
            <Button
              variant="outline"
              className="h-11 flex-1 rounded-md sm:flex-none"
              leftIcon={
                listing.removed_at ? (
                  <RotateCcw className="size-4" />
                ) : (
                  <Ban className="size-4" />
                )
              }
              onClick={onModerate}
            >
              {tm(listing.removed_at ? "listing.restore.action" : "listing.block.action")}
            </Button>
          )
        ) : (
          <Button
            asChild
            className="h-11 flex-1 rounded-md sm:flex-none"
            leftIcon={<Pencil className="size-4" />}
          >
            <Link href={editHref}>{t("page.edit")}</Link>
          </Button>
        )}
        {listing.publicly_visible && (
          <Button
            variant="outline"
            asChild
            className="h-11 flex-1 rounded-md sm:flex-none"
            leftIcon={<ExternalLink className="size-4" />}
          >
            <Link
              href={`/find-room/listing/${encodeURIComponent(listing.slug)}`}
              target="_blank"
            >
              {t("page.viewPublicPage")}
            </Link>
          </Button>
        )}
        {!admin && !listing.removed_at && listing.status !== "ARCHIVED" && (
          <Button
            variant={published ? "ghost" : "outline"}
            className="h-11 flex-1 rounded-md sm:flex-none"
            loading={pending}
            disabled={pending}
            leftIcon={
              published ? <EyeOff className="size-4" /> : <Megaphone className="size-4" />
            }
            onClick={onVisibility}
          >
            {published ? t("page.hide") : t("page.publish")}
          </Button>
        )}
      </div>
    </article>
  );
}
