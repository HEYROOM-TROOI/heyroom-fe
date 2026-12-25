"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Building2,
  CalendarCheck,
  Check,
  ChevronRight,
  DoorOpen,
  Maximize2,
  Users,
} from "lucide-react";
import { PROPERTY_TYPE_LABEL_KEYS } from "@/components/public-site/PublicListingCard";
import { Link } from "@/i18n/navigation";
import {
  publicListingMediaUrl,
  type PublicProperty,
  type PublicPropertyRoom,
} from "@/lib/api/public-marketplace";
import { useFormat } from "@/lib/i18n/use-format";
import { sortPublicListingRooms } from "@/lib/public-listing-room";
import { cn } from "@/lib/utils";

const PREVIEW = 6;

/** Size, people, type and move-in date at a glance; ranges when the listing covers several rooms. */
export function ListingFacts({ listing }: { listing: PublicProperty }) {
  const t = useTranslations("public.listingDetail");
  const tCard = useTranslations("public.listingCard");
  const fmt = useFormat();
  const areas = listing.rooms.flatMap((room) => (room.area_m2 ? [room.area_m2] : []));
  const [min, max] = [Math.min(...areas), Math.max(...areas)];
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const facts = [
    ...(areas.length
      ? [
          {
            Icon: Maximize2,
            label: t("factArea"),
            value: `${fmt.number(min)}${max > min ? `–${fmt.number(max)}` : ""} m²`,
          },
        ]
      : []),
    {
      Icon: Users,
      label: t("factCapacity"),
      value: t("factCapacityValue", {
        capacity: Math.max(...listing.rooms.map((room) => room.capacity)),
      }),
    },
    {
      Icon: Building2,
      label: t("infoType"),
      value: tCard(PROPERTY_TYPE_LABEL_KEYS[listing.property_type] ?? "propertyTypeOther"),
    },
    {
      Icon: CalendarCheck,
      label: t("factMoveIn"),
      value:
        listing.available_from && listing.available_from > today
          ? t("moveInFrom", { date: fmt.date(listing.available_from) })
          : t("moveInNow"),
    },
  ];
  return (
    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
      {facts.map(({ Icon, label, value }) => (
        <div key={label} className="flex items-start gap-2.5">
          <Icon
            className="text-brand-navy mt-0.5 size-5 shrink-0"
            strokeWidth={1.75}
            aria-hidden
          />
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-900">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/**
 * Every room still for rent in the place. On the listing of one room the others open their own listing, with their own
 * photos and reviews; on the listing of a whole place, pressing a room picks it for the request.
 */
export function ListingRooms({
  listing,
  selectedRoomId,
  onSelect,
}: {
  listing: PublicProperty;
  selectedRoomId?: string;
  onSelect: (roomId: string) => void;
}) {
  const t = useTranslations("public.listingDetail");
  const [showAll, setShowAll] = useState(false);
  const own = sortPublicListingRooms(listing.rooms);
  const others = sortPublicListingRooms(listing.other_rooms ?? []);
  const count = own.length + others.length;
  if (count < 2) return null;
  const pickable = own.length > 1;
  const cover = listing.media.find(
    (media) => media.is_cover && media.mime_type.startsWith("image/"),
  );
  const row =
    "flex w-full items-center gap-3.5 p-3 text-left sm:gap-4 sm:px-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70]";
  const idle = "transition-colors hover:bg-[#f7f5ef]";
  const active = "bg-[#edf3fb]";

  const cards = [
    ...own.map((room) => {
      const selected = selectedRoomId === room.id;
      return {
        id: room.id,
        card: pickable ? (
          <button
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(room.id)}
            className={cn(row, selected ? active : idle)}
          >
            <RoomSummary room={room} />
            <Mark on={selected}>{selected ? t("roomSelected") : t("chooseRoom")}</Mark>
          </button>
        ) : (
          <div aria-current="true" className={cn(row, active)}>
            <RoomSummary room={room} cover={cover?.url} />
            <Mark on>{t("roomCurrent")}</Mark>
          </div>
        ),
      };
    }),
    ...others.map((room) => ({
      id: room.id,
      card: (
        <Link href={`/find-room/listing/${room.slug}`} className={cn(row, idle)}>
          <RoomSummary room={room} cover={room.cover_url} />
          <span className="flex shrink-0 justify-end sm:w-24">
            <ChevronRight className="size-5 text-slate-400" aria-hidden />
          </span>
        </Link>
      ),
    })),
  ];

  return (
    <section id="phong-con-trong" className="scroll-mt-6 border-t border-[#e8e2d8] pt-8">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-semibold">{t("roomsTitle", { count })}</h2>
        {count > PREVIEW && (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((current) => !current)}
            className="-my-2 min-h-11 shrink-0 text-sm font-semibold text-[#123b70] underline-offset-4 hover:underline"
          >
            {showAll ? t("roomsLess") : t("roomsAll", { count })}
          </button>
        )}
      </div>
      <p className="mt-1.5 text-sm leading-6 text-slate-600">
        {pickable ? t("roomsPickHint") : t("roomsOpenHint", { name: listing.name })}
      </p>
      <ul className="mt-5 divide-y divide-[#e8e2d8] overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white">
        {(showAll ? cards : cards.slice(0, PREVIEW)).map(({ id, card }) => (
          <li key={id}>{card}</li>
        ))}
      </ul>
    </section>
  );
}

function RoomSummary({ room, cover }: { room: PublicPropertyRoom; cover?: string | null }) {
  const t = useTranslations("public.listingDetail");
  const fmt = useFormat();
  return (
    <>
      <span className="text-brand-navy relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#edf3fb]">
        {cover ? (
          <Image
            src={publicListingMediaUrl(cover)}
            alt=""
            fill
            unoptimized
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <DoorOpen className="size-7" strokeWidth={1.5} aria-hidden />
        )}
      </span>
      <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <span className="block min-w-0">
          <span className="block font-semibold text-slate-900">{room.name}</span>
          <span className="mt-0.5 block text-xs leading-5 text-slate-500">
            {room.area_m2 ? `${fmt.number(room.area_m2)} m² · ` : ""}
            {t("capacityText", { capacity: room.capacity })}
          </span>
        </span>
        <span className="mt-0.5 block text-sm font-semibold whitespace-nowrap text-[#123b70] sm:mt-0">
          {fmt.vnd(room.monthly_rent)}
          <span className="font-normal text-slate-500"> {t("perMonth")}</span>
        </span>
      </span>
    </>
  );
}

function Mark({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="flex shrink-0 justify-end sm:w-24">
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
          on ? "bg-[#123b70] text-white" : "border border-[#123b70] text-[#123b70]",
        )}
      >
        {on && <Check className="size-3" aria-hidden />}
        {children}
      </span>
    </span>
  );
}
