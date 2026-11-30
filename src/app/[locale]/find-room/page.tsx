import { listingKindFilters, listingKinds } from "./listing-kinds";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FindRoomResults } from "@/app/[locale]/find-room/FindRoomResults";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { INITIAL_LISTING_BATCH_SIZE } from "@/lib/public-listing-pagination";
import baseConfig from "@/lib/configs/base";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";
import type { ApiEnvelope, PublicPropertyPage } from "@/lib/api/public-marketplace";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.findRoom");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/find-room" },
    // `index: true` here would override the global allow_indexing switch, so gate it.
    robots: indexingAllowed(await getPublicSiteSettings())
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

type SearchValue = string | string[] | undefined;

function first(value: SearchValue): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function areaBound(value: SearchValue): string {
  const raw = first(value).trim();
  const area = Number(raw);
  return raw && Number.isFinite(area) && area >= 0 && area <= 99_999_999.99
    ? String(area)
    : "";
}

async function fetchInitialListings(filters: {
  q: string;
  kind: string;
  city: string;
  ward: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  maxArea: string;
}): Promise<PublicPropertyPage | undefined> {
  const params = new URLSearchParams({ pageSize: String(INITIAL_LISTING_BATCH_SIZE) });
  if (filters.q) params.set("q", filters.q);
  if (filters.city) params.set("city", filters.city);
  if (filters.ward) params.set("ward", filters.ward);
  for (const [key, value] of Object.entries(listingKindFilters(filters.kind))) {
    if (value) params.set(key, value);
  }
  if (filters.minPrice) params.set("min_rent", filters.minPrice);
  if (filters.maxPrice) params.set("max_rent", filters.maxPrice);
  if (filters.minArea) params.set("min_area", filters.minArea);
  if (filters.maxArea) params.set("max_area", filters.maxArea);

  try {
    const response = await fetch(
      `${baseConfig.backendDomain}/api/v1/public/listings?${params.toString()}`,
      { next: { revalidate: 30 } },
    );
    if (!response.ok) return undefined;
    const payload = (await response.json()) as ApiEnvelope<PublicPropertyPage>;
    return payload.data ?? undefined;
  } catch {
    return undefined;
  }
}

export default async function FindRoomPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchValue>>;
}) {
  const params = await searchParams;
  const minArea = areaBound(params.minArea);
  const maxArea = areaBound(params.maxArea);
  const initialFilters = {
    q: first(params.q),
    kind: listingKinds
      .filter(({ value }) => first(params.kind).split(",").includes(value))
      .map(({ value }) => value)
      .join(","),
    city: first(params.city),
    ward: first(params.ward) || first(params.district),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
    minArea,
    maxArea: maxArea && Number(maxArea) >= Number(minArea) ? maxArea : "",
  };
  const initialListings = await fetchInitialListings(initialFilters);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <FindRoomResults
        key={JSON.stringify(initialFilters)}
        initialFilters={initialFilters}
        initialListings={initialListings}
      />
      <PublicSiteFooter />
    </main>
  );
}
