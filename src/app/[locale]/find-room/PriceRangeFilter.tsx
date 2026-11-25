"use client";

import { useLocale, useTranslations } from "next-intl";
import { Slider } from "radix-ui";
import { localeTag } from "@/lib/i18n/format";
import type { AppLocale } from "@/i18n/routing";

export const RENT_STEP = 500_000;
export const RENT_RANGE_MAX = 50_000_000;

function toSliderValue(value: string, fallback: number): number {
  const parsed = Number(value);
  if (!value || !Number.isFinite(parsed)) return fallback;
  return Math.min(RENT_RANGE_MAX, Math.max(0, parsed));
}

function parsePriceInput(value: string): number | null {
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  return Math.min(RENT_RANGE_MAX, Number(digits));
}

export function PriceRangeFilter({
  minPrice,
  maxPrice,
  onChange,
}: {
  minPrice: string;
  maxPrice: string;
  onChange: (range: { minPrice: string; maxPrice: string }) => void;
}) {
  const t = useTranslations("public.findRoom.price");
  const locale = useLocale() as AppLocale;
  const minimum = toSliderValue(minPrice, 0);
  const maximum = Math.max(minimum, toSliderValue(maxPrice, RENT_RANGE_MAX));
  const range: [number, number] = [minimum, maximum];

  function formatRent(value: number, upperLimit = false): string {
    if (upperLimit && value === RENT_RANGE_MAX) {
      return t("maxShort", {
        value: new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 1 }).format(
          value / 1_000_000,
        ),
      });
    }
    if (value === 0) return t("zero");
    return t("millions", {
      value: new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 1 }).format(
        value / 1_000_000,
      ),
    });
  }

  function formatPriceInput(value: string): string {
    if (!value) return "";
    const parsed = Number(value);
    return Number.isFinite(parsed)
      ? new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 0 }).format(parsed)
      : "";
  }

  function changeMinimum(rawValue: string) {
    const nextMinimum = parsePriceInput(rawValue);
    if (nextMinimum === null || nextMinimum === 0) {
      onChange({ minPrice: "", maxPrice });
      return;
    }
    const currentMaximum = maxPrice ? toSliderValue(maxPrice, RENT_RANGE_MAX) : null;
    onChange({
      minPrice: String(nextMinimum),
      maxPrice:
        currentMaximum !== null && currentMaximum < nextMinimum
          ? String(nextMinimum)
          : maxPrice,
    });
  }

  function changeMaximum(rawValue: string) {
    const nextMaximum = parsePriceInput(rawValue);
    if (nextMaximum === null || nextMaximum === RENT_RANGE_MAX) {
      onChange({ minPrice, maxPrice: "" });
      return;
    }
    const currentMinimum = minPrice ? toSliderValue(minPrice, 0) : 0;
    onChange({
      minPrice: nextMaximum < currentMinimum ? String(nextMaximum) : minPrice,
      maxPrice: String(nextMaximum),
    });
  }

  return (
    <div className="space-y-2 border-t border-[#eee9e0] pt-4">
      <div className="space-y-1 text-sm font-semibold text-slate-800">
        <span>{t("rangeLabel")}</span>
        <span className="block text-xs font-medium text-[#123b70] tabular-nums">
          {formatRent(range[0])} – {formatRent(range[1], true)}
        </span>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        <label className="block space-y-1">
          <span className="block text-xs font-medium text-slate-600">{t("from")} · ₫</span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={formatPriceInput(minPrice)}
            onChange={(event) => changeMinimum(event.target.value)}
            placeholder="0"
            aria-label={t("minAria")}
            className="h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-sm font-normal text-slate-900 tabular-nums outline-none placeholder:text-slate-400 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-medium text-slate-600">{t("to")} · ₫</span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={formatPriceInput(maxPrice)}
            onChange={(event) => changeMaximum(event.target.value)}
            placeholder={t("maxPlaceholder", {
              value: new Intl.NumberFormat(localeTag(locale), {
                maximumFractionDigits: 0,
              }).format(RENT_RANGE_MAX),
            })}
            aria-label={t("maxAria")}
            className="h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-sm font-normal text-slate-900 tabular-nums outline-none placeholder:text-slate-400 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </label>
      </div>
      <Slider.Root
        className="relative mt-1 flex h-5 w-full touch-none items-center select-none"
        min={0}
        max={RENT_RANGE_MAX}
        step={RENT_STEP}
        minStepsBetweenThumbs={0}
        value={range}
        onValueChange={([nextMinimum = 0, nextMaximum = RENT_RANGE_MAX]) =>
          onChange({
            minPrice: nextMinimum === 0 ? "" : String(nextMinimum),
            maxPrice: nextMaximum === RENT_RANGE_MAX ? "" : String(nextMaximum),
          })
        }
      >
        <Slider.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-slate-200">
          <Slider.Range className="absolute h-full bg-[#123b70]" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={t("minAria")}
          className="group relative block size-5 rounded-full border-2 border-[#123b70] bg-white shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-[#123b70]/20"
        >
          <span className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 rounded bg-slate-900 px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100 group-focus:opacity-100">
            {t("fromValue", { value: formatRent(range[0]) })}
          </span>
        </Slider.Thumb>
        <Slider.Thumb
          aria-label={t("maxAria")}
          className="group relative block size-5 rounded-full border-2 border-[#123b70] bg-white shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-[#123b70]/20"
        >
          <span className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 rounded bg-slate-900 px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100 group-focus:opacity-100">
            {t("toValue", { value: formatRent(range[1], true) })}
          </span>
        </Slider.Thumb>
      </Slider.Root>
    </div>
  );
}
