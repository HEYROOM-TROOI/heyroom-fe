import type { PublicPostListItem } from "@/api/models/publicPostListItem";
import baseConfig from "@/lib/configs/base";

export function postCoverUrl(url: string): string {
  return new URL(url, baseConfig.backendDomain).toString();
}

/** Each article exists in one language only, so the link always uses the article's own, not the page's. */
export function postHref({ slug, locale }: Pick<PublicPostListItem, "slug" | "locale">) {
  return `/${locale}/blog/${encodeURIComponent(slug)}`;
}
