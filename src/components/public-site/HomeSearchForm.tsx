"use client";

import { useMemo, useState, type ReactNode } from "react";
import Form from "next/form";
import { Building2, MapPin, Search, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { useAddressKitProvinces } from "@/lib/hooks/use-address-kit";

const popularLocations: SearchableSelectOption[] = [
  {
    value: "Hồ Chí Minh",
    label: "TP. Hồ Chí Minh",
    description: "Sài Gòn · HCM",
  },
  { value: "Hà Nội", label: "Hà Nội", description: "Thủ đô" },
  {
    value: "Vũng Tàu",
    label: "Vũng Tàu",
    description: "Bà Rịa - Vũng Tàu",
  },
  { value: "Đồng Nai", label: "Đồng Nai", description: "Biên Hòa và khu vực lân cận" },
  {
    value: "Biên Hòa",
    label: "Biên Hòa, Đồng Nai",
    description: "Khu vực có tin cho thuê tại Đồng Nai",
  },
  { value: "Đà Nẵng", label: "Đà Nẵng" },
  { value: "Cần Thơ", label: "Cần Thơ" },
  { value: "Hải Phòng", label: "Hải Phòng" },
  { value: "Bình Dương", label: "Bình Dương" },
];

const roomTypes: SearchableSelectOption[] = [
  { value: "", label: "Tất cả loại hình" },
  { value: "room", label: "Phòng trọ" },
  { value: "studio", label: "Studio / căn hộ" },
  { value: "house", label: "Nhà nguyên căn" },
];

const budgets = [
  { value: "", label: "Không giới hạn", minPrice: "", maxPrice: "" },
  { value: "under-2m", label: "Dưới 2 triệu / tháng", minPrice: "", maxPrice: "2000000" },
  { value: "2m-4m", label: "2–4 triệu / tháng", minPrice: "2000000", maxPrice: "4000000" },
  { value: "4m-6m", label: "4–6 triệu / tháng", minPrice: "4000000", maxPrice: "6000000" },
  { value: "6m-10m", label: "6–10 triệu / tháng", minPrice: "6000000", maxPrice: "10000000" },
  { value: "over-10m", label: "Trên 10 triệu / tháng", minPrice: "10000000", maxPrice: "" },
] satisfies (SearchableSelectOption & { minPrice: string; maxPrice: string })[];
const budgetOptions: SearchableSelectOption[] = budgets.map(({ value, label }) => ({
  value,
  label,
}));

function normalizeProvinceName(name: string): string {
  return name.replace(/^(tỉnh|thành phố)\s+/i, "").trim();
}

export function HomeSearchForm() {
  const provincesQuery = useAddressKitProvinces();
  const [city, setCity] = useState("");
  const [kind, setKind] = useState("");
  const [budget, setBudget] = useState("");

  const locationOptions = useMemo(() => {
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

    return [...popularLocations, ...provinces];
  }, [provincesQuery.data]);

  const selectedBudget = budgets.find((option) => option.value === budget) ?? {
    minPrice: "",
    maxPrice: "",
  };

  return (
    <div className="relative z-20 mt-8 w-full max-w-[1140px] lg:col-span-2 xl:-mt-[11rem]">
      <Form
        action="/find-room"
        id="home-search"
        className="flex w-full flex-col gap-1 rounded-[1.75rem] border border-slate-100 bg-white p-3 shadow-[0_20px_55px_-36px_rgba(15,23,42,0.45)] sm:p-4 lg:flex-row lg:items-center lg:gap-0 lg:rounded-full lg:p-2"
      >
        <SearchField icon={MapPin} label="Khu vực" className="lg:flex-[1.35]">
          <SearchableSelect
            id="home-search-location"
            label={<span className="sr-only">Chọn tỉnh hoặc thành phố</span>}
            options={locationOptions}
            value={city}
            onValueChange={setCity}
            placeholder="Tỉnh / thành phố"
            searchPlaceholder="Tìm tỉnh / thành phố..."
            emptyText={
              provincesQuery.isError ? "Không tải được danh sách" : "Không có kết quả"
            }
            clearable={false}
            triggerClassName="h-7 min-h-7 rounded-none border-0 bg-transparent px-0 py-0 text-[15px] font-semibold text-slate-900 shadow-none focus-visible:border-transparent focus-visible:ring-0"
            contentClassName="mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-slate-100 p-1 shadow-xl"
          />
          {city ? <input type="hidden" name="city" value={city} readOnly /> : null}
        </SearchField>

        <SearchField
          icon={Building2}
          label="Loại hình"
          className="border-t border-slate-100 lg:flex-[0.95] lg:border-t-0 lg:border-l"
        >
          <SearchableSelect
            id="home-search-kind"
            label={<span className="sr-only">Loại hình cho thuê</span>}
            options={roomTypes}
            value={kind}
            onValueChange={setKind}
            placeholder="Tất cả loại hình"
            searchPlaceholder="Tìm loại hình..."
            clearable={false}
            triggerClassName="h-7 min-h-7 rounded-none border-0 bg-transparent px-0 py-0 text-[15px] font-semibold text-slate-900 shadow-none focus-visible:border-transparent focus-visible:ring-0"
            contentClassName="mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-slate-100 p-1 shadow-xl"
          />
          {kind ? <input type="hidden" name="kind" value={kind} readOnly /> : null}
        </SearchField>

        <SearchField
          icon={Wallet}
          label="Ngân sách / tháng"
          className="border-t border-slate-100 lg:flex-[1.05] lg:border-t-0 lg:border-l"
        >
          <SearchableSelect
            id="home-search-budget"
            label={<span className="sr-only">Mức ngân sách thuê mỗi tháng</span>}
            options={budgetOptions}
            value={budget}
            onValueChange={setBudget}
            placeholder="Không giới hạn"
            searchPlaceholder="Chọn khoảng giá..."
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
          aria-label="Tìm phòng trọ"
          title="Tìm phòng trọ"
          className="inline-flex size-14 shrink-0 items-center justify-center self-end rounded-full bg-[#123b70] text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] lg:ml-2 lg:self-auto"
        >
          <Search className="size-5" aria-hidden="true" />
        </button>
      </Form>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Bạn có thể xem tin công khai mà không cần đăng nhập.
      </p>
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
