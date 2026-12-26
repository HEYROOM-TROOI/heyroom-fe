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
    // The API caches this and refreshes it on every edit; a second cache here would show the landlord the old photos.
    { cache: "no-store" },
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

  const metaTitle = listing.seo_title?.trim() || listing.title;
  const metaDescription =
    listing.seo_description?.trim() ||
    listing.description?.slice(0, 160) ||
    t("metaDescriptionFallback", { city: listing.city });
  // Layout title.template already appends the brand — do not append it here.
  const coverMedia = listing.media?.find((item) => item.mime_type.startsWith("image/"));
  // Media URLs are BE-relative; absolute crawler URLs use the public BE origin
  // (same rule as site-settings og-image — no /api proxy on the FE origin).
  const ogImageUrl = coverMedia ? `${baseConfig.backendDomain}${coverMedia.url}` : null;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: `/find-room/listing/${encodeURIComponent(listing.slug)}` },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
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
