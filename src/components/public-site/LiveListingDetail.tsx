"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { usePublicListing, type PublicProperty } from "@/lib/api/public-marketplace";
import { sortPublicListingRooms } from "@/lib/public-listing-room";
import { useFormat } from "@/lib/i18n/use-format";
import { formatPublicListingAddress } from "@/lib/public-listing-location";
import { Link } from "@/i18n/navigation";
import { ListingFacilities } from "@/components/public-site/ListingFacilities";
import { ListingGallery } from "@/components/public-site/ListingGallery";
import { ListingHighlights } from "@/components/public-site/ListingHighlights";
import { ListingOwnerCard } from "@/components/public-site/ListingOwnerCard";
import { ListingFacts, ListingRooms } from "@/components/public-site/ListingRooms";
import { ListingRatingLink, ListingReviews } from "@/components/reviews/ListingReviews";

const ListingInquiryForm = dynamic(
  () =>
    import("@/components/public-site/ListingInquiryForm").then(
      (module) => module.ListingInquiryForm,
    ),
  {
    ssr: false,
    loading: () => <div className="h-72 animate-pulse rounded-xl bg-slate-100" />,
  },
);

const ListingLocationMap = dynamic(
  () => import("@/components/public-site/ListingLocationMap"),
  {
    ssr: false,
    loading: () => <div className="h-80 animate-pulse bg-[#f1eee7]" />,
  },
);

export function LiveListingDetail({
  slug,
  initialListing,
}: {
  slug: string;
  initialListing?: PublicProperty;
}) {
  const t = useTranslations("public.listingDetail");
  const fmt = useFormat();
  const listingQuery = usePublicListing(slug, initialListing);
  const listing = listingQuery.data?.data;
  const [selectedRoomId, setSelectedRoomId] = useState<string>();
  const sortedRooms = listing ? sortPublicListingRooms(listing.rooms) : [];
  const activeRoomId = selectedRoomId ?? sortedRooms[0]?.id;
  const roomCount = sortedRooms.length + (listing?.other_rooms?.length ?? 0);
  const startingRent = listing
    ? (listing.monthly_rent ?? sortedRooms[0]?.monthly_rent ?? null)
    : null;

  function selectRoom(roomId: string) {
    setSelectedRoomId(roomId);
    requestAnimationFrame(() =>
      document
        .getElementById("gui-yeu-cau")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      {listingQuery.isLoading ? (
        <div
          className="mx-auto max-w-7xl px-5 py-12 sm:px-8"
          aria-busy="true"
          aria-label={t("loadingAria")}
        >
          <div className="h-10 w-2/3 animate-pulse bg-slate-200" />
          <div className="mt-6 h-[26rem] animate-pulse bg-slate-200" />
          <div className="mt-6 h-44 animate-pulse bg-slate-200" />
        </div>
      ) : listingQuery.isError || !listing ? (
        <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
          <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
            {t("unavailableEyebrow")}
          </p>
          <h1 className="mt-3 text-3xl font-semibold">{t("notFoundTitle")}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("notFoundHint")}</p>
          <Link
            href="/find-room"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-[#123b70]"
          >
            <ArrowLeft className="size-4" />
            {t("backToSearch")}
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
          <Link
            href="/find-room"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
          >
            <ArrowLeft className="size-4" />
            {t("backToList")}
          </Link>

          <div className="mt-6 flex flex-col gap-5 border-b border-[#e8e2d8] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                {t("publishedEyebrow", { name: listing.name })}
              </p>
              <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
                {listing.title}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="size-4 shrink-0" />
                {formatPublicListingAddress(
                  listing.address_line,
                  listing.ward,
                  listing.district,
                  listing.city,
                )}
              </p>
              <ListingRatingLink listingId={listing.listing_id} />
            </div>
            <div className="shrink-0 md:text-right">
              <p className="text-xs text-slate-500">
                {t(listing.rooms.length > 1 ? "rentFrom" : "rent")}
              </p>
              <p className="mt-1 text-2xl font-semibold whitespace-nowrap text-[#123b70]">
                {startingRent !== null ? fmt.vnd(startingRent) : t("contactFallback")}
                <span className="ml-1 text-sm font-normal text-slate-500">
                  {t("perMonth")}
                </span>
              </p>
              {roomCount > 1 && (
                <a
                  href="#phong-con-trong"
                  className="mt-1 inline-block text-sm font-semibold text-[#123b70] underline underline-offset-4"
                >
                  {t("seeRooms", { count: roomCount })}
                </a>
              )}
            </div>
          </div>

          {listing.media.length ? (
            <ListingGallery media={listing.media} title={listing.title} />
          ) : (
            <div className="mt-6 flex min-h-56 items-center justify-center border border-dashed border-slate-300 bg-white text-sm text-slate-500">
              {t("noMedia")}
            </div>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-10">
              <ListingHighlights highlights={listing.highlights ?? []} city={listing.city} />

              <section>
                <h2 className="text-xl font-semibold">{t("infoTitle")}</h2>
                <ListingFacts listing={listing} />
                {listing.description ? (
                  <p className="mt-5 max-w-3xl text-sm leading-7 whitespace-pre-line text-slate-600">
                    {listing.description}
                  </p>
                ) : (
                  <p className="mt-5 text-sm text-slate-500">{t("noDescription")}</p>
                )}
              </section>

              <ListingRooms
                listing={listing}
                selectedRoomId={activeRoomId}
                onSelect={selectRoom}
              />

              <ListingFacilities amenities={listing.amenities ?? []} />

              <ListingReviews listingId={listing.listing_id} />

              <section className="border-t border-[#e8e2d8] pt-8">
                <h2 className="text-xl font-semibold">{t("locationTitle")}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {formatPublicListingAddress(
                    listing.address_line,
                    listing.ward,
                    listing.district,
                    listing.city,
                  )}
                </p>
                <div className="mt-4">
                  {listing.latitude !== null && listing.longitude !== null ? (
                    <ListingLocationMap listing={listing} />
                  ) : (
                    <div className="flex min-h-52 items-center justify-center border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-600">
                      {t("noCoordinates")}
                    </div>
                  )}
                </div>
              </section>

              <section className="border-t border-[#e8e2d8] pt-8">
                <h2 className="text-xl font-semibold">{t("stepsTitle")}</h2>
                <ol className="mt-5 grid gap-5 sm:grid-cols-2">
                  {[
                    {
                      Icon: CalendarDays,
                      title: t("step1Title"),
                      description: t("step1Desc"),
                    },
                    {
                      Icon: MessageCircle,
                      title: t("step2Title"),
                      description: t("step2Desc"),
                    },
                    { Icon: MapPin, title: t("step3Title"), description: t("step3Desc") },
                    { Icon: ShieldCheck, title: t("step4Title"), description: t("step4Desc") },
                  ].map(({ Icon, title, description }) => (
                    <li key={title} className="flex gap-4 border-t border-slate-300 pt-4">
                      <Icon className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
                      <div>
                        <h3 className="font-semibold">{title}</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <aside className="h-fit border border-[#e8e2d8] bg-white p-5 lg:sticky lg:top-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#b85e15]">{t("contactEyebrow")}</p>
                  <h2 className="mt-2 text-lg font-semibold">{t("contactTitle")}</h2>
                </div>
                <Clock3 className="size-5 text-[#123b70]" />
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{t("contactIntro")}</p>
              {listing.owner ? (
                <div className="mt-5">
                  <ListingOwnerCard
                    slug={slug}
                    listingId={listing.listing_id}
                    owner={listing.owner}
                  />
                </div>
              ) : (
                <div className="mt-5 border-y border-slate-200 py-4 text-sm text-slate-500">
                  {t("contactPrivacy")}
                </div>
              )}
              <a
                href="#gui-yeu-cau"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#123b70] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
              >
                <CalendarDays className="size-4" />
                {t("contactCta")}
              </a>
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                {t("contactDisclaimer")}
              </p>
            </aside>
          </div>

          <section
            id="gui-yeu-cau"
            className="mt-12 scroll-mt-6 border-t border-[#e8e2d8] pt-8 pb-6 lg:pb-10"
          >
            <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
                  {t("formEyebrow")}
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  {t("formTitle")}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{t("formIntro")}</p>
              </div>
              <ListingInquiryForm
                listing={listing}
                selectedRoomId={activeRoomId}
                onRoomChange={setSelectedRoomId}
              />
            </div>
          </section>
        </div>
      )}
      <PublicSiteFooter />
    </main>
  );
}
