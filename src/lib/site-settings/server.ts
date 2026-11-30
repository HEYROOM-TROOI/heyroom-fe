import { cache } from "react";
import baseConfig from "@/lib/configs/base";
import type { PublicSiteSettingsResponse } from "@/api/models/publicSiteSettingsResponse";
import type { PublicSiteSettingsResponseData } from "@/api/models/publicSiteSettingsResponseData";

/**
 * Server-side read of /api/v1/public/site-settings, shared by generateMetadata,
 * the root layout and SEO routes via React `cache` (one fetch per render).
 * Any failure returns null so the site keeps rendering from i18n defaults.
 */
// ponytail: up to 60s staleness after an admin save; upgrade path = authenticated on-demand revalidateTag.
export const getPublicSiteSettings = cache(
  async (): Promise<PublicSiteSettingsResponseData> => {
    try {
      const res = await fetch(`${baseConfig.backendDomain}/api/v1/public/site-settings`, {
        next: { revalidate: 60 },
      });
      if (!res.ok) return null;
      const body = (await res.json()) as PublicSiteSettingsResponse;
      if (!body.success || !body.data) return null;
      return body.data;
    } catch {
      return null;
    }
  },
);

/** Site-wide indexing gate: settings `allow_indexing === false` → noindex. */
export function indexingAllowed(settings: PublicSiteSettingsResponseData): boolean {
  return settings?.value.meta.allow_indexing !== false;
}
