import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LiveListingDetail } from "@/components/public-site/LiveListingDetail";
import type { PublicPropertyDetailResponse } from "@/api/models/publicPropertyDetailResponse";
import baseConfig from "@/lib/configs/base";
import type { PublicProperty } from "@/lib/api/public-marketplace";

async function fetchListing(slug: string): Promise<PublicProperty | null> {
  const response = await fetch(
    `${baseConfig.backendDomain}/api/v1/public/listings/${encodeURIComponent(slug)}`,
    { next: { revalidate: 30 } },
  );

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Public listing request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as PublicPropertyDetailResponse;
  if (!payload.success || !payload.data) {
    throw new Error("Public listing API returned an invalid detail response");
  }

  return payload.data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTranslations("public.listingDetail");
  const listing = await fetchListing(slug);
  if (!listing) {
    return {
      title: t("metaNotFound"),
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${listing.title} · HeyRoom`,
    description:
      listing.description?.slice(0, 160) ||
      t("metaDescriptionFallback", { city: listing.city }),
    alternates: { canonical: `/find-room/listing/${encodeURIComponent(listing.slug)}` },
    openGraph: {
      title: `${listing.title} · HeyRoom`,
      description:
        listing.description?.slice(0, 160) ||
        t("metaDescriptionFallback", { city: listing.city }),
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await fetchListing(slug);
  if (!listing) notFound();
  return <LiveListingDetail slug={slug} initialListing={listing} />;
}
