"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import Form from "next/form";
import { Building2, MapPin, Search, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { useAddressKitProvinces } from "@/lib/hooks/use-address-kit";

const budgetRanges = [
  { value: "", labelKey: "budgetAny", minPrice: "", maxPrice: "" },
  { value: "under-2m", labelKey: "budgetUnder2m", minPrice: "", maxPrice: "2000000" },
  { value: "2m-4m", labelKey: "budget2To4", minPrice: "2000000", maxPrice: "4000000" },
  { value: "4m-6m", labelKey: "budget4To6", minPrice: "4000000", maxPrice: "6000000" },
  { value: "6m-10m", labelKey: "budget6To10", minPrice: "6000000", maxPrice: "10000000" },
  { value: "over-10m", labelKey: "budgetOver10m", minPrice: "10000000", maxPrice: "" },
] as const;

function normalizeProvinceName(name: string): string {
  return name.replace(/^(tỉnh|thành phố)\s+/i, "").trim();
}

export function HomeSearchForm({ variant = "default" }: { variant?: "default" | "hero" }) {
  const t = useTranslations("public.homeSearch");
  const provincesQuery = useAddressKitProvinces();
  const [city, setCity] = useState("");
  const [kind, setKind] = useState("");
  const [budget, setBudget] = useState("");

  const popularLocations: SearchableSelectOption[] = [
    { value: "Hồ Chí Minh", label: t("cityHcm"), description: t("cityHcmDesc") },
    { value: "Hà Nội", label: t("cityHanoi"), description: t("cityHanoiDesc") },
    { value: "Vũng Tàu", label: t("cityVungTau"), description: t("cityVungTauDesc") },
    { value: "Đồng Nai", label: t("cityDongNai"), description: t("cityDongNaiDesc") },
    { value: "Biên Hòa", label: t("cityBienHoa"), description: t("cityBienHoaDesc") },
    { value: "Đà Nẵng", label: t("cityDaNang") },
    { value: "Cần Thơ", label: t("cityCanTho") },
    { value: "Hải Phòng", label: t("cityHaiPhong") },
    { value: "Bình Dương", label: t("cityBinhDuong") },
  ];

  const roomTypes: SearchableSelectOption[] = [
    { value: "", label: t("kindAll") },
    { value: "room", label: t("kindRoom") },
    { value: "studio", label: t("kindStudio") },
    { value: "house", label: t("kindHouse") },
  ];

  const budgetOptions: SearchableSelectOption[] = budgetRanges.map(({ value, labelKey }) => ({
    value,
    label: t(labelKey),
  }));

  const popularValues = new Set(popularLocations.map((option) => option.value));
  const provinces = (provincesQuery.data ?? [])
    .map((province) => {
      const value = normalizeProvinceName(province.name);
      const isHoChiMinh = value.toLocaleLowerCase("vi-VN").includes("hồ chí minh");
      return {
        value: isHoChiMinh ? "Hồ Chí Minh" : value,
        label: province.name,
        description: province.administrativeLevel,
      };
    })
    .filter((option) => !popularValues.has(option.value));
  const locationOptions = [...popularLocations, ...provinces];

  const selectedBudget = budgetRanges.find((option) => option.value === budget) ?? {
    minPrice: "",
    maxPrice: "",
  };

  return (
    <div
      className={
        variant === "hero"
          ? "relative z-20 w-full"
          : "relative z-20 mt-8 w-full max-w-[1140px] lg:col-span-2 xl:-mt-[11rem]"
      }
    >
      <Form
        action="/find-room"
        id="home-search"
        className="flex w-full flex-col gap-1 rounded-[1.75rem] border border-slate-100 bg-white p-3 shadow-[0_20px_55px_-36px_rgba(15,23,42,0.45)] sm:p-4 lg:flex-row lg:items-center lg:gap-0 lg:rounded-full lg:p-2"
      >
        <SearchField icon={MapPin} label={t("locationLabel")} className="lg:flex-[1.35]">
          <SearchableSelect
            id="home-search-location"
            label={<span className="sr-only">{t("locationSr")}</span>}
            options={locationOptions}
            value={city}
            onValueChange={setCity}
            placeholder={t("cityPlaceholder")}
            searchPlaceholder={t("citySearchPlaceholder")}
            emptyText={provincesQuery.isError ? t("listLoadFailed") : t("noResults")}
            clearable={false}
            triggerClassName="h-7 min-h-7 rounded-none border-0 bg-transparent px-0 py-0 text-[15px] font-semibold text-slate-900 shadow-none focus-visible:border-transparent focus-visible:ring-0"
            contentClassName="mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-slate-100 p-1 shadow-xl"
          />
          {city ? <input type="hidden" name="city" value={city} readOnly /> : null}
        </SearchField>

        <SearchField
          icon={Building2}
          label={t("kindLabel")}
          className="border-t border-slate-100 lg:flex-[0.95] lg:border-t-0 lg:border-l"
        >
          <SearchableSelect
            id="home-search-kind"
            label={<span className="sr-only">{t("kindSr")}</span>}
            options={roomTypes}
            value={kind}
            onValueChange={setKind}
            placeholder={t("kindAll")}
            searchPlaceholder={t("kindSearchPlaceholder")}
            clearable={false}
            triggerClassName="h-7 min-h-7 rounded-none border-0 bg-transparent px-0 py-0 text-[15px] font-semibold text-slate-900 shadow-none focus-visible:border-transparent focus-visible:ring-0"
            contentClassName="mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-slate-100 p-1 shadow-xl"
          />
          {kind ? <input type="hidden" name="kind" value={kind} readOnly /> : null}
        </SearchField>

        <SearchField
          icon={Wallet}
          label={t("budgetLabel")}
          className="border-t border-slate-100 lg:flex-[1.05] lg:border-t-0 lg:border-l"
        >
          <SearchableSelect
            id="home-search-budget"
            label={<span className="sr-only">{t("budgetSr")}</span>}
            options={budgetOptions}
            value={budget}
            onValueChange={setBudget}
            placeholder={t("budgetAny")}
            searchPlaceholder={t("budgetSearchPlaceholder")}
            clearable={false}
            triggerClassName="h-7 min-h-7 rounded-none border-0 bg-transparent px-0 py-0 text-[15px] font-semibold text-slate-900 shadow-none focus-visible:border-transparent focus-visible:ring-0"
            contentClassName="mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-slate-100 p-1 shadow-xl"
          />
          {selectedBudget.minPrice ? (
            <input type="hidden" name="minPrice" value={selectedBudget.minPrice} readOnly />
          ) : null}
          {selectedBudget.maxPrice ? (
            <input type="hidden" name="maxPrice" value={selectedBudget.maxPrice} readOnly />
          ) : null}
        </SearchField>

        <button
          type="submit"
          aria-label={t("searchAria")}
          title={t("searchAria")}
          className="inline-flex size-14 shrink-0 items-center justify-center self-end rounded-full bg-[#123b70] text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] lg:ml-2 lg:self-auto"
        >
          <Search className="size-5" aria-hidden="true" />
        </button>
      </Form>
    </div>
  );
}

function SearchField({
  icon: Icon,
  label,
  className = "",
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex min-h-[4.5rem] min-w-0 items-center gap-3 px-3 py-2 sm:px-5 lg:px-6 ${className}`}
    >
      <Icon className="size-5 shrink-0 text-slate-300 lg:size-6" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-5 font-semibold text-slate-900">{label}</p>
        {children}
      </div>
    </div>
  );
}
