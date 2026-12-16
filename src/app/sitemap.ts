import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import baseConfig from "@/lib/configs/base";
import siteUrl from "@/lib/configs/site-url";
import type { PublicPostListResponse } from "@/api/models/publicPostListResponse";

const SITE_URL = siteUrl;
const SITEMAP_PAGE_SIZE = 50;
// Hard stop so a backend pagination bug can never hang the build.
const MAX_PAGES = 100;

/** Public, indexable routes — each emitted once per locale (FE-I18N-01 §5.4). */
const PUBLIC_PATHS = [
  "",
  "/find-room",
  "/blog",
  "/pricing",
  "/about",
  "/contact",
  "/privacy-policy",
  "/owner-application",
];

interface SitemapPost {
  slug: string;
  locale: "vi" | "en";
  lastModified: string;
}

/**
 * Published editorial posts only — drafts and pending posts never enter the
 * sitemap. All pages are walked (Task 47 §7): a site with more posts than one
 * 50-row page must still list every public article.
 */
async function fetchPublishedPosts(): Promise<SitemapPost[]> {
  const posts: SitemapPost[] = [];
  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const response = await fetch(
        `${baseConfig.backendDomain}/api/v1/public/posts?page=${page}&pageSize=${SITEMAP_PAGE_SIZE}`,
        { next: { revalidate: 300 } },
      );
      if (!response.ok) break;
      const payload = (await response.json()) as PublicPostListResponse;
      if (!payload.success || !payload.data) break;
      posts.push(
        ...payload.data.rows.map((row) => ({
          slug: row.slug,
          locale: row.locale,
          // dateModified follows the approved public content, not workflow bumps.
          lastModified: row.content_modified_at || row.updated_at,
        })),
      );
      if (posts.length >= payload.data.count) break;
    }
  } catch {
    return posts;
  }
  return posts;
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
    // Only index a post at the URL matching its approved language.
    url: SITE_URL + "/" + post.locale + "/blog/" + post.slug,
    lastModified: new Date(post.lastModified),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...postEntries];
}
