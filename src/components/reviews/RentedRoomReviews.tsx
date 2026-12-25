"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FormDialog } from "@/components/ui/form-dialog";
import { useRentedListings, type RentedListing } from "@/lib/api/listing-reviews";
import { ReviewForm } from "./ReviewForm";
import { Stars } from "./Stars";

/** Rate the room you rent: its public page is hidden while you live there, so this is the only way in. */
export function RentedRoomReviews({ enabled }: { enabled: boolean }) {
  const t = useTranslations("reviews.rented");
  const rooms = useRentedListings(enabled).data?.data ?? [];
  const [selected, setSelected] = useState<RentedListing | null>(null);
  if (!rooms.length) return null;
  const close = () => setSelected(null);

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">{t("title")}</h2>
      <p className="mt-1 text-sm text-slate-600">{t("hint")}</p>
      <ul className="mt-4 divide-y divide-[#e8e2d8] rounded-2xl border border-[#e8e2d8] bg-white px-5">
        {rooms.map((room) => (
          <li
            key={room.listing_id}
            className="flex flex-wrap items-center justify-between gap-3 py-4"
          >
            <div className="min-w-0">
              <p className="font-semibold">
                {room.room_name} · {room.property_name}
              </p>
              {room.my_rating && <Stars value={room.my_rating.rating} className="mt-1" />}
            </div>
            <button
              type="button"
              onClick={() => setSelected(room)}
              className="min-h-10 rounded-full border border-[#123b70] px-4 text-sm font-semibold text-[#123b70] hover:bg-[#edf3fb]"
            >
              {t(room.my_rating ? "edit" : "rate")}
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <FormDialog
          title={t("title")}
          description={`${selected.room_name} · ${selected.property_name}`}
          onClose={close}
        >
          <ReviewForm
            listingId={selected.listing_id}
            reviewId={selected.my_rating?.id}
            initial={selected.my_rating ?? undefined}
            withStars
            onDone={close}
            onCancel={close}
          />
        </FormDialog>
      )}
    </section>
  );
}
