import type { MetadataRoute } from "next";
import siteUrl from "@/lib/configs/site-url";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";

const SITE_URL = siteUrl;

/** Generated from the same canonical origin as sitemap.ts (task 44 §7.1). */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getPublicSiteSettings();
  if (!indexingAllowed(settings)) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
      sitemap: `${SITE_URL}/sitemap.xml`,
    };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Workspace/account areas stay behind server-side authorization and are
        // not meant for search. The public blog (/blog) and /about remain
        // crawlable; robots.txt is not an authorization mechanism.
        disallow: [
          "/dashboard",
          "/posts",
          "/post-reviews",
          "/accounts",
          "/audit-logs",
          "/owners",
          "/tenants",
          "/settings",
          "/bills",
          "/payments",
          "/invoices",
          "/contracts",
          "/contract-types",
          "/properties",
          "/rooms",
          "/beds",
          "/buildings",
          "/residence-records",
          "/room-checkout-requests",
          "/incidents",
          "/incident-types",
          "/technician-board",
          "/notifications",
          "/payment-reminders",
          "/owner-applications",
          "/property-inquiries",
          "/rentals",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
