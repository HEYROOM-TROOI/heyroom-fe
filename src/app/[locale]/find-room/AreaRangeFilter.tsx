"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Slider } from "radix-ui";

const AREA_PRESETS = [
  { label: "all", minArea: "", maxArea: "" },
  { label: "under30", minArea: "", maxArea: "29.99" },
  { label: "from30to50", minArea: "30", maxArea: "50" },
  { label: "from50to80", minArea: "50", maxArea: "80" },
] as const;

const AREA_SLIDER_LIMIT = 120;

export function AreaRangeFilter({
  minArea,
  maxArea,
  onChange,
}: {
  minArea: string;
  maxArea: string;
  onChange: (range: { minArea: string; maxArea: string }) => void;
}) {
  const t = useTranslations("public.findRoom.area");
  const format = useFormatter();
  const min = Number(minArea) || 0;
  const limit = Math.max(AREA_SLIDER_LIMIT, Math.ceil(Number(maxArea) || 0), Math.ceil(min));
  const max = maxArea ? Math.max(min, Number(maxArea)) : limit;
  const preset = AREA_PRESETS.find(
    (option) => option.minArea === minArea && option.maxArea === maxArea,
  );
  const formatArea = (area: number) => format.number(area, { maximumFractionDigits: 2 });
  const summary = preset
    ? t(preset.label)
    : t(maxArea ? "range" : "minimum", { min: formatArea(min), max: formatArea(max) });

  return (
    <fieldset className="border-t border-[#eee9e0] pt-4">
      <legend className="sr-only">{t("label")}</legend>
      <p aria-hidden="true" className="mb-2 text-sm font-semibold text-slate-800">
        {t("label")}
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {AREA_PRESETS.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={preset === option}
            onClick={() => onChange({ minArea: option.minArea, maxArea: option.maxArea })}
            className="min-h-10 rounded-lg border border-slate-200 px-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] aria-pressed:border-[#123b70]/25 aria-pressed:bg-[#edf3fb] aria-pressed:text-[#123b70]"
          >
            {t(option.label)}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs font-medium text-[#123b70] tabular-nums">{summary}</p>
      <Slider.Root
        min={0}
        max={limit}
        step={1}
        value={[min, max]}
        onValueChange={([nextMin = 0, nextMax = limit]) =>
          onChange({
            minArea: nextMin === 0 ? "" : String(nextMin),
            maxArea: nextMax === max ? maxArea : nextMax === limit ? "" : String(nextMax),
          })
        }
        className="relative flex h-7 w-full touch-none items-center select-none"
      >
        <Slider.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-slate-200">
          <Slider.Range className="absolute h-full bg-[#123b70]" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={t("minLabel")}
          aria-valuetext={`${formatArea(min)} m²`}
          className="block size-5 rounded-full border-2 border-[#123b70] bg-white shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-[#123b70]/20"
        />
        <Slider.Thumb
          aria-label={t("maxLabel")}
          aria-valuetext={maxArea ? `${formatArea(max)} m²` : t("unlimited")}
          className="block size-5 rounded-full border-2 border-[#123b70] bg-white shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-[#123b70]/20"
        />
      </Slider.Root>
      <div
        aria-hidden="true"
        className="flex justify-between text-xs text-slate-500 tabular-nums"
      >
        <span>0 m²</span>
        <span>{formatArea(limit)}+ m²</span>
      </div>
    </fieldset>
  );
}
