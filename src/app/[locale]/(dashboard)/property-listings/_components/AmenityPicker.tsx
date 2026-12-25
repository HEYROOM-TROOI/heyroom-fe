"use client";

import { useTranslations } from "next-intl";
import { AMENITY_GROUPS, AMENITY_ICONS, type ListingAmenity } from "@/lib/listing-amenities";
import { cn } from "@/lib/utils";

interface AmenityPickerProps {
  amenities: ListingAmenity[];
  onAmenitiesChange: (amenities: ListingAmenity[]) => void;
  showUtilityPrices: boolean;
  onShowUtilityPricesChange: (show: boolean) => void;
}

/** One tap per amenity; all of it is optional. */
export function AmenityPicker({
  amenities,
  onAmenitiesChange,
  showUtilityPrices,
  onShowUtilityPricesChange,
}: AmenityPickerProps) {
  const t = useTranslations("amenities");
  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-slate-600">{t("picker.hint")}</p>
      {AMENITY_GROUPS.map(({ key, items }) => (
        <div key={key} role="group" aria-label={t(`groups.${key}`)}>
          <p className="text-sm font-medium text-slate-800">{t(`groups.${key}`)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {items.map((code) => {
              const Icon = AMENITY_ICONS[code];
              const selected = amenities.includes(code);
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onAmenitiesChange(
                      selected
                        ? amenities.filter((item) => item !== code)
                        : [...amenities, code],
                    )
                  }
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
                    selected
                      ? "border-brand-navy bg-brand-navy text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-slate-500",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {t(`items.${code}`)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
        <input
          type="checkbox"
          checked={showUtilityPrices}
          onChange={(event) => onShowUtilityPricesChange(event.target.checked)}
          className="accent-brand-navy mt-0.5 size-5 shrink-0"
        />
        <span className="text-sm">
          <span className="font-medium text-slate-800">{t("picker.utilityPrices")}</span>
          <span className="mt-0.5 block text-xs leading-5 text-slate-600">
            {t("picker.utilityPricesHint")}
          </span>
        </span>
      </label>
    </div>
  );
}
