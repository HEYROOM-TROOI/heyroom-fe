"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AMENITY_GROUPS,
  AMENITY_ICONS,
  previewAmenities,
  type ListingAmenity,
} from "@/lib/listing-amenities";

const PREVIEW = 9;

export function ListingFacilities({ amenities }: { amenities: ListingAmenity[] }) {
  const t = useTranslations("amenities");
  const listId = useId();
  const [open, setOpen] = useState(false);
  const known = amenities.filter((code) => code in AMENITY_ICONS);
  if (!known.length) return null;

  const grid = (codes: readonly ListingAmenity[]) => (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-3">
      {codes.map((code) => {
        const Icon = AMENITY_ICONS[code];
        return (
          <li key={code} className="flex items-start gap-2.5 text-sm leading-5 text-slate-700">
            <Icon className="text-brand-navy size-5 shrink-0" strokeWidth={1.75} aria-hidden />
            {t(`items.${code}`)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <section className="border-t border-[#e8e2d8] pt-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">{t("facilitiesTitle")}</h2>
        {known.length > PREVIEW && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((current) => !current)}
            className="-my-2 min-h-11 shrink-0 text-sm font-semibold text-[#123b70] underline-offset-4 hover:underline"
          >
            {open ? t("showLess") : t("showAll", { count: known.length })}
          </button>
        )}
      </div>
      <div id={listId} className="mt-5">
        {open ? (
          <div className="space-y-6">
            {AMENITY_GROUPS.map(({ key, items }) => {
              const codes = items.filter((code) => known.includes(code));
              return codes.length ? (
                <div key={key}>
                  <h3 className="mb-3 text-sm font-semibold text-slate-900">
                    {t(`groups.${key}`)}
                  </h3>
                  {grid(codes)}
                </div>
              ) : null;
            })}
          </div>
        ) : (
          grid(previewAmenities(known, PREVIEW))
        )}
      </div>
      <p className="mt-5 text-xs leading-5 text-slate-500">{t("facilitiesNote")}</p>
    </section>
  );
}
