import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import baseConfig from "@/lib/configs/base";
import siteUrl from "@/lib/configs/site-url";
import type { PublicPostListResponse } from "@/api/models/publicPostListResponse";

const SITE_URL = siteUrl;

/** Public, indexable routes — each emitted once per locale (FE-I18N-01 §5.4). */
const PUBLIC_PATHS = [
  "",
  "/find-room",
  "/blog",
  "/about",
  "/privacy-policy",
  "/owner-application",
];

interface SitemapPost {
  slug: string;
  updated_at: string;
}

/** Published editorial posts only — drafts and pending posts never enter the sitemap. */
async function fetchPublishedPosts(): Promise<SitemapPost[]> {
  try {
    const response = await fetch(
      `${baseConfig.backendDomain}/api/v1/public/posts?page=1&pageSize=50`,
      {
        next: { revalidate: 300 },
      },
    );
    if (!response.ok) return [];
    const payload = (await response.json()) as PublicPostListResponse;
    if (!payload.success || !payload.data) return [];
    return payload.data.rows.map((row) => ({ slug: row.slug, updated_at: row.updated_at }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await fetchPublishedPosts();
  const staticEntries: MetadataRoute.Sitemap = routing.locales.flatMap((locale) =>
    PUBLIC_PATHS.map((path) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
        ),
      },
    })),
  );

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    // Editorial posts are Vietnamese-first; no hreflang alternates until a real
    // translation exists (task 44 §7: hreflang only joins equivalent versions).
    url: `${SITE_URL}/${routing.defaultLocale}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...postEntries];
}
