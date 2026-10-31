import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

/** Keep old shared links working while the live public listing route is canonical. */
export default async function LegacyListingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  redirect({ href: `/find-room/listing/${encodeURIComponent(slug)}`, locale });
}
