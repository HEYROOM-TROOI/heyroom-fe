"use client";

import { useTranslations } from "next-intl";
import {
  Armchair,
  BadgePercent,
  DoorClosed,
  Maximize2,
  ShieldCheck,
  Smile,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useFormat } from "@/lib/i18n/use-format";
import type { ListingHighlight } from "@/lib/listing-amenities";
import { cn } from "@/lib/utils";

const ICONS: Record<ListingHighlight["code"], LucideIcon> = {
  RATING: Star,
  PRICE: BadgePercent,
  SPACE: Maximize2,
  UTILITIES: Zap,
  SELF_CONTAINED: DoorClosed,
  FURNISHED: Armchair,
  SECURITY: ShieldCheck,
  FREEDOM: Smile,
};

/** Each point carries the fact it is based on; the backend leaves out what it cannot prove. */
export function ListingHighlights({
  highlights,
  city,
}: {
  highlights: ListingHighlight[];
  city: string;
}) {
  const t = useTranslations("amenities");
  const fmt = useFormat();
  if (!highlights.length) return null;

  const detail = ({ code, values, amenities }: ListingHighlight) => {
    const items = amenities.map((amenity) => t(`items.${amenity}`).toLowerCase()).join(", ");
    switch (code) {
      case "RATING":
        return t("highlights.RATING.detail", {
          average: fmt.number(values.average),
          count: values.count,
        });
      case "PRICE":
        return t("highlights.PRICE.detail", {
          percent: values.percent,
          rooms: values.rooms,
          city,
        });
      case "SPACE":
        return t("highlights.SPACE.detail", { area: values.per_person });
      case "UTILITIES":
        return t(
          values.water_per_person
            ? "highlights.UTILITIES.detailPerPerson"
            : "highlights.UTILITIES.detail",
          { electricity: fmt.vnd(values.electricity), water: fmt.vnd(values.water) },
        );
      case "SELF_CONTAINED":
        return t("highlights.SELF_CONTAINED.detail");
      case "FURNISHED":
        return t("highlights.FURNISHED.detail", { items });
      case "SECURITY":
        return t("highlights.SECURITY.detail", { items });
      case "FREEDOM":
        return `${items.charAt(0).toUpperCase()}${items.slice(1)}.`;
    }
  };

  return (
    <section className="rounded-2xl border border-[#e8e2d8] bg-white p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{t("highlightsTitle")}</h2>
      <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {highlights.map((highlight) => {
          const Icon = ICONS[highlight.code];
          const rating = highlight.code === "RATING";
          return (
            <li key={highlight.code} className="flex gap-3.5">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  rating ? "bg-amber-50 text-amber-400" : "text-brand-navy bg-[#edf3fb]",
                )}
              >
                <Icon className={cn("size-5", rating && "fill-current")} aria-hidden />
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-900">
                  {t(`highlights.${highlight.code}.title`)}
                </h3>
                <p className="mt-0.5 text-sm leading-6 text-slate-600">{detail(highlight)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
