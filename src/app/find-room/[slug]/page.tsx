import { redirect } from "next/navigation";

/** Keep old shared links working while the live public listing route is canonical. */
export default async function LegacyListingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/find-room/listing/${encodeURIComponent(slug)}`);
}
