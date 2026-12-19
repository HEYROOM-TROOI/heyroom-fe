"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { PROPERTY_TYPE_LABEL_KEYS } from "@/components/public-site/PublicListingCard";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import {
  publicListingMediaUrl,
  usePublicListing,
  type PublicProperty,
} from "@/lib/api/public-marketplace";
import { sortPublicListingRooms } from "@/lib/public-listing-room";
import { useFormat } from "@/lib/i18n/use-format";
import { formatPublicListingAddress } from "@/lib/public-listing-location";
import { Link } from "@/i18n/navigation";
import { ListingOwnerCard } from "@/components/public-site/ListingOwnerCard";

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
  const tCard = useTranslations("public.listingCard");
  const fmt = useFormat();
  const listingQuery = usePublicListing(slug, initialListing);
  const listing = listingQuery.data?.data;
  const [selectedRoomId, setSelectedRoomId] = useState<string>();
  const sortedRooms = listing ? sortPublicListingRooms(listing.rooms) : [];
  const activeRoomId = selectedRoomId ?? sortedRooms[0]?.id;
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
            </div>
            <div className="md:text-right">
              <p className="text-xs text-slate-500">{t("rentFrom")}</p>
              <p className="mt-1 text-2xl font-semibold text-[#123b70]">
                {startingRent !== null ? fmt.vnd(startingRent) : t("contactFallback")}
                <span className="ml-1 text-sm font-normal text-slate-500">
                  {t("perMonth")}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {t("roomsAvailable", { count: listing.rooms.length })}
              </p>
            </div>
          </div>

          {listing.media.length ? (
            <section aria-label={t("mediaAria")} className="mt-6">
              {(() => {
                const ordered = [...listing.media].sort(
                  (a, b) => Number(b.is_cover) - Number(a.is_cover),
                );
                const cover = ordered[0];
                const rest = ordered.slice(1, 4);
                return (
                  <div
                    className={`grid gap-2 ${rest.length ? "md:grid-cols-[1.6fr_1fr]" : ""}`}
                  >
                    <div className="relative min-h-[280px] overflow-hidden bg-[#e9e2d6] md:min-h-[430px]">
                      {cover.mime_type.startsWith("video/") ? (
                        <video
                          src={publicListingMediaUrl(cover.url)}
                          controls
                          preload="metadata"
                          className="h-full min-h-[280px] w-full object-cover md:min-h-[430px]"
                          aria-label={t("videoAlt", { title: listing.title })}
                        />
                      ) : (
                        <Image
                          src={publicListingMediaUrl(cover.url)}
                          alt={t("coverAlt", { title: listing.title })}
                          fill
                          unoptimized
                          priority
                          sizes="(min-width: 1024px) 60vw, 100vw"
                          className="object-cover"
                        />
                      )}
                    </div>
                    {rest.length > 0 && (
                      <div
                        className={`grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-1 ${
                          rest.length === 1
                            ? "md:grid-rows-1"
                            : rest.length === 2
                              ? "md:grid-rows-2"
                              : "md:grid-rows-3"
                        }`}
                      >
                        {rest.map((media, index) => (
                          <div
                            key={media.id}
                            className="relative min-h-24 overflow-hidden bg-[#e9e2d6] md:min-h-0"
                          >
                            {media.mime_type.startsWith("video/") ? (
                              <video
                                src={publicListingMediaUrl(media.url)}
                                controls
                                preload="metadata"
                                className="h-full w-full object-cover"
                                aria-label={t("videoIndexAlt", {
                                  index: index + 2,
                                  title: listing.title,
                                })}
                              />
                            ) : (
                              <Image
                                src={publicListingMediaUrl(media.url)}
                                alt={t("imageIndexAlt", {
                                  index: index + 2,
                                  title: listing.title,
                                })}
                                fill
                                unoptimized
                                sizes="(min-width: 768px) 40vw, 33vw"
                                className="object-cover"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </section>
          ) : (
            <div className="mt-6 flex min-h-56 items-center justify-center border border-dashed border-slate-300 bg-white text-sm text-slate-500">
              {t("noMedia")}
            </div>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-10">
              <section>
                <h2 className="text-xl font-semibold">{t("infoTitle")}</h2>
                {listing.description ? (
                  <p className="mt-3 max-w-3xl text-sm leading-7 whitespace-pre-line text-slate-600">
                    {listing.description}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">{t("noDescription")}</p>
                )}
                <dl className="mt-6 grid grid-cols-2 gap-px border border-[#e8e2d8] bg-[#e8e2d8] sm:grid-cols-3">
                  {[
                    [
                      t("infoType"),
                      tCard(
                        PROPERTY_TYPE_LABEL_KEYS[listing.property_type] ?? "propertyTypeOther",
                      ),
                    ],
                    [t("infoArea"), listing.district ?? listing.city],
                    [t("infoRooms"), String(listing.rooms.length)],
                    ...(listing.available_from
                      ? [[t("infoAvailableFrom"), fmt.date(listing.available_from)]]
                      : []),
                  ].map(([label, value]) => (
                    <div key={label} className="bg-white p-4">
                      <dt className="text-xs text-slate-500">{label}</dt>
                      <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {sortedRooms.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => selectRoom(room.id)}
                      className={`border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#123b70] hover:shadow-md ${activeRoomId === room.id ? "border-[#123b70] ring-2 ring-[#123b70]/15" : "border-slate-200"}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-semibold">{room.name}</h3>
                        <span className="text-sm font-semibold text-[#123b70]">
                          {fmt.vnd(room.monthly_rent)} {t("perMonth")}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {room.area_m2 ? `${room.area_m2} m² · ` : ""}
                        {t("capacityText", { capacity: room.capacity })}
                      </p>
                      <span className="mt-3 block text-xs font-semibold text-[#123b70]">
                        {t("chooseRoom")}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="border-t border-[#e8e2d8] pt-8">
                <div className="flex items-center gap-3">
                  <Star className="size-5 text-[#b85e15]" />
                  <h2 className="text-xl font-semibold">{t("reviewsTitle")}</h2>
                </div>
                <p className="mt-4 border border-dashed border-slate-300 bg-white p-5 text-sm leading-6 text-slate-600">
                  {t("reviewsNote")}
                </p>
              </section>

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
            className="mt-12 scroll-mt-6 border-t border-[#e8e2d8] pt-8"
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
