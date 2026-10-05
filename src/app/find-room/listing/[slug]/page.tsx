import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveListingDetail } from "@/components/public-site/LiveListingDetail";
import baseConfig from "@/lib/configs/base";
import type { ApiEnvelope, PublicProperty } from "@/lib/api/public-marketplace";

async function fetchListing(slug: string): Promise<PublicProperty | null> {
  try {
    const response = await fetch(
      `${baseConfig.backendDomain}/api/v1/public/listings/${encodeURIComponent(slug)}`,
      { next: { revalidate: 30 } },
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as ApiEnvelope<PublicProperty>;
    return payload.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await fetchListing(slug);
  if (!listing) {
    return {
      title: "Không tìm thấy tin · HeyRoom",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${listing.title} · HeyRoom`,
    description:
      listing.description?.slice(0, 160) ||
      `Xem phòng còn trống tại ${listing.city} trên HeyRoom.`,
    alternates: { canonical: `/find-room/listing/${encodeURIComponent(listing.slug)}` },
    openGraph: {
      title: `${listing.title} · HeyRoom`,
      description:
        listing.description?.slice(0, 160) ||
        `Xem phòng còn trống tại ${listing.city} trên HeyRoom.`,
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
