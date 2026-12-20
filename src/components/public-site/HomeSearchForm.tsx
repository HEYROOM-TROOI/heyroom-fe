"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import Form from "next/form";
import { Building2, ChevronDown, MapPin, Search, TextSearch, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { KeywordSearchField } from "./KeywordSearchField";
import { shortCityName } from "@/lib/home/facets";
import { cn } from "@/lib/utils";

const budgetRanges = [
  { value: "", labelKey: "budgetAny", minPrice: "", maxPrice: "" },
  { value: "under-2m", labelKey: "budgetUnder2m", minPrice: "", maxPrice: "2000000" },
  { value: "2m-4m", labelKey: "budget2To4", minPrice: "2000000", maxPrice: "4000000" },
  { value: "4m-6m", labelKey: "budget4To6", minPrice: "4000000", maxPrice: "6000000" },
  { value: "6m-10m", labelKey: "budget6To10", minPrice: "6000000", maxPrice: "10000000" },
  { value: "over-10m", labelKey: "budgetOver10m", minPrice: "10000000", maxPrice: "" },
] as const;

const TRIGGER =
  "h-6 min-h-6 rounded-none border-0 bg-transparent px-0 py-0 text-[15px] font-semibold text-slate-900 shadow-none focus-visible:border-transparent focus-visible:ring-0";
const CONTENT =
  "mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-slate-100 p-1 shadow-xl";

/**
 * The hero search. Once it scrolls under the header it becomes a compact centred bar pinned below it
 * (one form, so what the visitor picked stays); on small screens the bar is a summary that opens it.
 */
export function HomeSearchForm() {
  const t = useTranslations("public.homeSearch");
  const provincesQuery = useAddressKitProvinces();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState("");
  const [budget, setBudget] = useState("");
  const slotRef = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState<{ top: number; height: number } | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!slot || !header) return;
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      const top = header.offsetHeight;
      observer = new IntersectionObserver(
        ([entry]) => {
          const passed = entry.boundingClientRect.top < top;
          setPin((current) =>
            passed ? { top, height: current?.height ?? slot.offsetHeight } : null,
          );
          if (!passed) setExpanded(false);
        },
        // Fires when the top edge of the form crosses the bottom edge of the header.
        { rootMargin: `-${top}px 0px 0px 0px`, threshold: [0, 0.99, 1] },
      );
      observer.observe(slot);
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);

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
      const value = shortCityName(province.name);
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
  const labelOf = (options: SearchableSelectOption[], value: string) =>
    options.find((option) => option.value === value)?.label;
  const summary = [
    (city && labelOf(locationOptions, city)) || t("summaryAnywhere"),
    labelOf(roomTypes, kind),
    labelOf(budgetOptions, budget),
  ].join(" · ");
  const pinned = pin !== null;
  const pickLocation = useCallback((value: string) => {
    setCity(value);
    setQ("");
  }, []);
  const submitSearch = useCallback(() => formRef.current?.requestSubmit(), []);

  return (
    <div
      ref={slotRef}
      className="relative w-full"
      style={pin ? { height: pin.height } : undefined}
    >
      <div
        className={cn(
          pinned &&
            "animate-in slide-in-from-top-2 fade-in fixed inset-x-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 py-2 shadow-[0_10px_30px_-22px_rgba(15,23,42,0.55)] backdrop-blur duration-200 motion-reduce:animate-none sm:px-8",
        )}
        style={pin ? { top: pin.top } : undefined}
      >
        {pinned && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="home-search"
            onClick={() => setExpanded((open) => !open)}
            className="flex h-11 w-full items-center gap-3 rounded-full border border-slate-200 bg-white pr-4 pl-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] lg:hidden"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#123b70] text-white">
              <Search className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="sr-only">{t("openFilters")}: </span>
              <span className="block truncate text-sm font-semibold text-slate-800">
                {summary}
              </span>
            </span>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-slate-500 transition-transform motion-reduce:transition-none",
                expanded && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
        )}
        <Form
          ref={formRef}
          action="/find-room"
          id="home-search"
          data-pinned={pinned || undefined}
          className={cn(
            "group/search w-full flex-col gap-1 bg-white lg:flex lg:flex-row lg:items-center lg:gap-0 lg:rounded-full lg:p-2",
            pinned
              ? "mx-auto max-w-[1120px] lg:border lg:border-slate-200 lg:p-1"
              : "rounded-[1.75rem] p-3 shadow-[0_24px_60px_-28px_rgba(8,30,58,0.65)] ring-1 ring-white/60",
            pinned && !expanded ? "hidden" : "flex",
            pinned && expanded && "mt-2 max-h-[70dvh] overflow-y-auto lg:mt-0",
          )}
        >
          {pinned && (
            // Widens while typing so the suggestions have room.
            <SearchField
              icon={TextSearch}
              label={t("keywordLabel")}
              className="transition-[flex-grow] duration-300 motion-reduce:transition-none lg:flex-[1.4] lg:focus-within:flex-[2]"
            >
              <KeywordSearchField
                value={q}
                onValueChange={setQ}
                locations={locationOptions}
                onPickLocation={pickLocation}
                onSearch={submitSearch}
              />
            </SearchField>
          )}

          <SearchField icon={MapPin} label={t("locationLabel")} className="lg:flex-[1.3]">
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
              triggerClassName={TRIGGER}
              contentClassName={CONTENT}
            />
            {city ? <input type="hidden" name="city" value={city} readOnly /> : null}
          </SearchField>

          <SearchField icon={Building2} label={t("kindLabel")} className="lg:flex-1">
            <SearchableSelect
              id="home-search-kind"
              label={<span className="sr-only">{t("kindSr")}</span>}
              options={roomTypes}
              value={kind}
              onValueChange={setKind}
              placeholder={t("kindAll")}
              searchPlaceholder={t("kindSearchPlaceholder")}
              clearable={false}
              triggerClassName={TRIGGER}
              contentClassName={CONTENT}
            />
            {kind ? <input type="hidden" name="kind" value={kind} readOnly /> : null}
          </SearchField>

          <SearchField icon={Wallet} label={t("budgetLabel")} className="lg:flex-1">
            <SearchableSelect
              id="home-search-budget"
              label={<span className="sr-only">{t("budgetSr")}</span>}
              options={budgetOptions}
              value={budget}
              onValueChange={setBudget}
              placeholder={t("budgetAny")}
              searchPlaceholder={t("budgetSearchPlaceholder")}
              clearable={false}
              triggerClassName={TRIGGER}
              contentClassName={CONTENT}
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
            className={cn(
              "inline-flex h-13 shrink-0 items-center justify-center gap-2 rounded-full bg-[#123b70] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] max-lg:mt-2",
              pinned ? "lg:h-10 lg:px-5 lg:text-sm" : "lg:h-14",
            )}
          >
            <Search className="size-[18px]" aria-hidden="true" />
            {t("submit")}
          </button>
        </Form>
      </div>
    </div>
  );
}

function SearchField({
  icon: Icon,
  label,
  className,
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex min-h-16 min-w-0 items-center gap-3 rounded-2xl px-4 py-2 transition-colors hover:bg-slate-50 lg:rounded-full lg:px-5",
        "lg:group-data-pinned/search:min-h-10 lg:group-data-pinned/search:gap-2.5 lg:group-data-pinned/search:px-4 lg:group-data-pinned/search:py-0.5",
        // Hairline between fields, hidden next to a hovered field so its highlight reads as one pill.
        "lg:not-first:before:absolute lg:not-first:before:inset-y-3 lg:not-first:before:left-0 lg:not-first:before:w-px lg:not-first:before:bg-slate-200 lg:hover:before:opacity-0",
        className,
      )}
    >
      <Icon className="size-5 shrink-0 text-[#e88022]" aria-hidden="true" />
      <div className="min-w-0 flex-1 lg:group-data-pinned/search:-mt-1.5">
        <p className="text-xs leading-5 font-medium text-slate-500 lg:group-data-pinned/search:hidden">
          {label}
        </p>
        {children}
      </div>
    </div>
  );
}
