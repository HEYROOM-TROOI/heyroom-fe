import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FindRoomResults } from "@/app/[locale]/find-room/FindRoomResults";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import baseConfig from "@/lib/configs/base";
import type { ApiEnvelope, PublicPropertyPage } from "@/lib/api/public-marketplace";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.findRoom");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/find-room" },
    robots: { index: true, follow: true },
  };
}

type SearchValue = string | string[] | undefined;

function first(value: SearchValue): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

async function fetchInitialListings(
  filters: {
    q: string;
    kind: string;
    city: string;
    ward: string;
    minPrice: string;
    maxPrice: string;
  },
  page: number,
): Promise<PublicPropertyPage | undefined> {
  const params = new URLSearchParams({ page: String(page), pageSize: "12" });
  const propertyType: Record<string, string> = {
    room: "DORM",
    studio: "MINI_APARTMENT",
    house: "HOUSE",
  };
  if (filters.q) params.set("q", filters.q);
  if (filters.city) params.set("city", filters.city);
  if (filters.ward) params.set("ward", filters.ward);
  if (propertyType[filters.kind]) params.set("property_type", propertyType[filters.kind]);
  if (filters.minPrice) params.set("min_rent", filters.minPrice);
  if (filters.maxPrice) params.set("max_rent", filters.maxPrice);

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
  const initialFilters = {
    q: first(params.q),
    kind: first(params.kind),
    city: first(params.city),
    ward: first(params.ward) || first(params.district),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
  };
  const initialPage = Math.max(1, Number(first(params.page)) || 1);
  const initialListings = await fetchInitialListings(initialFilters, initialPage);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <FindRoomResults
        key={JSON.stringify([initialFilters, initialPage])}
        initialFilters={initialFilters}
        initialPage={initialPage}
        initialListings={initialListings}
      />
      <PublicSiteFooter />
    </main>
  );
}
