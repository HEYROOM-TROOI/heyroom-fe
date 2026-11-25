"use client";

import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useAddressKitCommunes, useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { listingKinds } from "./listing-kinds";
import { AreaRangeFilter } from "./AreaRangeFilter";
import { PriceRangeFilter } from "./PriceRangeFilter";

export type Filters = {
  q: string;
  kind: string;
  city: string;
  ward: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  maxArea: string;
};

const kinds = [{ value: "", label: "kindAll" }, ...listingKinds] as const;

export function FindRoomFilters({
  draftFilters,
  setDraftFilters,
  onReset,
}: {
  draftFilters: Filters;
  setDraftFilters: Dispatch<SetStateAction<Filters>>;
  onReset: () => void;
}) {
  const t = useTranslations("public.findRoom");
  const [open, setOpen] = useState(false);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState("");
  const provincesQuery = useAddressKitProvinces();
  const hasFilters = Object.values(draftFilters).some(Boolean);

  const provinceOptions = useMemo(
    () =>
      (provincesQuery.data ?? []).map((province) => ({
        value: province.code,
        label: province.name,
      })),
    [provincesQuery.data],
  );
  const matchingProvince = provincesQuery.data?.find((province) => {
    const city = draftFilters.city.trim().toLocaleLowerCase("vi-VN");
    const name = province.name
      .replace(/^(tỉnh|thành phố)\s+/i, "")
      .trim()
      .toLocaleLowerCase("vi-VN");
    return Boolean(city) && (city === name || name.includes(city) || city.includes(name));
  });
  const provinceCode = selectedProvinceCode || matchingProvince?.code || "";
  const selectedCityValue = provinceCode || draftFilters.city;
  const communesQuery = useAddressKitCommunes(provinceCode);
  const communeOptions = useMemo(
    () =>
      (communesQuery.data ?? []).map((commune) => ({
        value: commune.code,
        label: commune.name,
      })),
    [communesQuery.data],
  );
  const communeCode =
    communesQuery.data?.find((commune) => commune.name === draftFilters.ward)?.code ?? "";

  function toggleKind(value: string) {
    setDraftFilters((current) => {
      if (!value) return { ...current, kind: "" };
      const selected = new Set(current.kind.split(","));
      if (selected.has(value)) selected.delete(value);
      else selected.add(value);
      return {
        ...current,
        kind: listingKinds
          .filter((kind) => selected.has(kind.value))
          .map((kind) => kind.value)
          .join(","),
      };
    });
  }

  function reset() {
    setSelectedProvinceCode("");
    onReset();
  }

  return (
    <aside
      aria-label={t("filterTitle")}
      className="min-w-0 self-start rounded-xl border border-[#e8e2d8] bg-white shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
    >
      <div className="flex min-h-16 items-center gap-2 border-b border-[#eee9e0] px-4">
        <h2 className="hidden items-center gap-2 text-sm font-semibold text-[#123b70] lg:flex">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          {t("filterTitle")}
        </h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="room-filter-fields"
          onClick={() => setOpen((current) => !current)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          {t("filterTitle")}
          <ChevronDown aria-hidden="true" className={open ? "size-4 rotate-180" : "size-4"} />
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className="ml-auto min-h-11 shrink-0 rounded-md text-xs font-semibold text-[#123b70] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {t("resetFilters")}
          </button>
        )}
      </div>
      <div id="room-filter-fields" className={open ? "block" : "hidden lg:block"}>
        <div className="space-y-5 px-5 py-5">
          <div className="space-y-1">
            <SearchableSelect
              label={<span className="font-semibold text-slate-700">{t("cityLabel")}</span>}
              options={provinceOptions}
              value={selectedCityValue}
              allowCustomValue
              onValueChange={(value) => {
                const province = provincesQuery.data?.find((item) => item.code === value);
                setSelectedProvinceCode(province?.code ?? "");
                setDraftFilters((current) => ({
                  ...current,
                  city: province?.name ?? value,
                  ward: "",
                }));
              }}
              placeholder={t("cityAllPlaceholder")}
              searchPlaceholder={t("citySearchPlaceholder")}
              emptyText={provincesQuery.isError ? t("listLoadFailed") : t("noResults")}
              isLoading={provincesQuery.isLoading}
              triggerClassName="mt-1.5 h-11 w-full rounded-lg border-slate-200 bg-slate-50/70 shadow-none"
            />
          </div>
          <div className="space-y-1">
            <SearchableSelect
              label={<span className="font-semibold text-slate-700">{t("wardLabel")}</span>}
              options={communeOptions}
              value={communeCode}
              onValueChange={(value) => {
                const commune = communesQuery.data?.find((item) => item.code === value);
                setDraftFilters((current) => ({ ...current, ward: commune?.name ?? "" }));
              }}
              placeholder={provinceCode ? t("wardAllPlaceholder") : t("wardNeedCityFirst")}
              searchPlaceholder={t("wardSearchPlaceholder")}
              emptyText={communesQuery.isError ? t("listLoadFailed") : t("noResults")}
              isLoading={communesQuery.isLoading}
              disabled={!provinceCode}
              triggerClassName="mt-1.5 h-11 w-full rounded-lg border-slate-200 bg-slate-50/70 shadow-none"
            />
          </div>
          <fieldset className="border-t border-[#eee9e0] pt-4">
            <legend className="sr-only">{t("kindLabel")}</legend>
            <p aria-hidden="true" className="mb-2 text-sm font-semibold text-slate-800">
              {t("kindLabel")}
            </p>
            <div className="grid gap-0.5">
              {kinds.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 has-checked:bg-[#edf3fb] has-checked:font-medium has-checked:text-[#123b70]"
                >
                  <input
                    type="checkbox"
                    value={value}
                    checked={draftFilters.kind.split(",").includes(value)}
                    onChange={() => toggleKind(value)}
                    className="size-4 shrink-0 accent-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                  />
                  <span>{t(label)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <AreaRangeFilter
            minArea={draftFilters.minArea}
            maxArea={draftFilters.maxArea}
            onChange={(range) => setDraftFilters((current) => ({ ...current, ...range }))}
          />
          <PriceRangeFilter
            minPrice={draftFilters.minPrice}
            maxPrice={draftFilters.maxPrice}
            onChange={(range) => setDraftFilters((current) => ({ ...current, ...range }))}
          />
        </div>
      </div>
    </aside>
  );
}
