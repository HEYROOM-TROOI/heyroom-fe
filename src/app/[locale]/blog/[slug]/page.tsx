import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PostContent, type PostContentMedia } from "@/components/public-site/PostContent";
import baseConfig from "@/lib/configs/base";
import type { PublicPostDetailResponse } from "@/api/models/publicPostDetailResponse";
import type { PublicPostDetail } from "@/api/models/publicPostDetail";
import type { PublicPostListResponse } from "@/api/models/publicPostListResponse";
import type { PublicPostListItem } from "@/api/models/publicPostListItem";
import { ArticleContents, ReadingProgress, ShareButton } from "@/components/blog/ArticleTools";
import { headingsOf } from "@/components/blog/article-headings";
import { postCoverUrl, postHref } from "@/components/blog/post-links";
import { TopicLabel } from "@/components/blog/TopicLabel";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";

/**
 * Other posts in the same language (Task 47 §6 — never suggest a post in the
 * wrong language), those of the same category first. The sidebar takes three of
 * the same category; the "read next" row takes the three after that, so a small
 * category is topped up with other topics instead of leaving the row out.
 */
async function fetchRelatedPosts(
  category: string,
  excludeSlug: string,
  locale: string,
): Promise<PublicPostListItem[]> {
  try {
    const params = new URLSearchParams({
      page: "1",
      pageSize: "50",
      locale,
    });
    const response = await fetch(`${baseConfig.backendDomain}/api/v1/public/posts?${params}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as PublicPostListResponse;
    if (!payload.success || !payload.data) return [];
    const others = payload.data.rows.filter((row) => row.slug !== excludeSlug);
    return [
      ...others.filter((row) => row.editorial_category === category),
      ...others.filter((row) => row.editorial_category !== category),
    ];
  } catch {
    return [];
  }
}

async function fetchPost(slug: string): Promise<PublicPostDetail | null> {
  try {
    const response = await fetch(
      `${baseConfig.backendDomain}/api/v1/public/posts/${encodeURIComponent(slug)}`,
      { next: { revalidate: 30 } },
    );
    if (response.status === 404) return null;
    if (!response.ok) return null;
    const payload = (await response.json()) as PublicPostDetailResponse;
    if (!payload.success || !payload.data) return null;
    return payload.data;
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
  const t = await getTranslations("public.blog");
  // Canonical is the exact language URL of the article (Task 47 §7), matching
  // the language-specific sitemap entry.
  const post = await fetchPost(decodeURIComponent(slug));
  if (!post) {
    return {
      title: t("metaNotFound"),
      robots: { index: false, follow: false },
    };
  }

  // Author-entered SEO copy wins; title/excerpt are the fallback (Task 47 §7).
  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || t("metaDescription");
  // dateModified tracks the approved public content, not workflow-only updates.
  const modifiedTime = post.content_modified_at || post.updated_at;
  return {
    title,
    description: description.slice(0, 160),
    alternates: {
      canonical: "/" + post.locale + "/blog/" + encodeURIComponent(post.slug),
    },
    // `index: true` here would override the global allow_indexing switch, so gate it.
    robots: indexingAllowed(await getPublicSiteSettings())
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title,
      description: description.slice(0, 160),
      type: "article",
      publishedTime: post.published_at,
      modifiedTime,
      url: "/" + post.locale + "/blog/" + encodeURIComponent(post.slug),
      ...(post.cover ? { images: [postCoverUrl(post.cover.url)] } : {}),
    },
  };
}

/** Article structured data mirrors exactly what the page renders. */
function ArticleJsonLd({ post }: { post: PublicPostDetail }) {
  const modifiedTime = post.content_modified_at || post.updated_at;
  const bodyImageUrls = (post.body_media ?? [])
    .map((media) => postCoverUrl(media.url))
    .slice(0, 2);
  const articleImageUrls = [
    ...(post.cover ? [postCoverUrl(post.cover.url)] : []),
    ...bodyImageUrls,
  ];
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    ...(post.excerpt ? { description: post.excerpt } : {}),
    ...(articleImageUrls.length > 0 ? { image: articleImageUrls } : {}),
    datePublished: post.published_at,
    dateModified: modifiedTime,
    inLanguage: post.locale,
    author: {
      "@type": "Organization",
      name: post.author_display_name || "HeyRoom",
    },
    publisher: {
      "@type": "Organization",
      name: "HeyRoom",
    },
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is escaped for the script context by React.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

function RelatedPostCard({
  post,
  dateLocale,
}: {
  post: PublicPostListItem;
  dateLocale: string;
}) {
  return (
    <li>
      <Link
        href={postHref(post)}
        className="group flex gap-3 rounded-xl p-2 transition hover:bg-[#f4f0e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        <span className="relative block aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-[#e9e2d6]">
          {post.cover ? (
            <Image
              src={postCoverUrl(post.cover.url)}
              alt={post.cover.alt_text || post.title}
              fill
              unoptimized
              sizes="96px"
              className="object-cover"
            />
          ) : null}
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <TopicLabel category={post.editorial_category} />
          <span className="line-clamp-2 text-sm leading-snug font-semibold text-slate-950 transition group-hover:text-[#123b70]">
            {post.title}
          </span>
          <span className="text-xs text-slate-500">
            {new Date(post.published_at).toLocaleDateString(dateLocale)}
          </span>
        </span>
      </Link>
    </li>
  );
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations("public.blog");
  const locale = await getLocale();
  const dateLocale = locale === "vi" ? "vi-VN" : "en-US";
  const post = await fetchPost(decodeURIComponent(slug));
  if (!post) notFound();
  if (post.locale !== locale) notFound();
  const relatedPosts = await fetchRelatedPosts(
    post.editorial_category,
    post.slug,
    post.locale,
  );
  const sidebarPosts = relatedPosts
    .filter((related) => related.editorial_category === post.editorial_category)
    .slice(0, 3);
  const nextUpPosts = relatedPosts.filter((row) => !sidebarPosts.includes(row)).slice(0, 3);
  const headings = headingsOf(post.content);
  const showContents = headings.length > 1;

  const published = new Date(post.published_at);
  const contentModified = new Date(post.content_modified_at || post.updated_at);
  const showUpdated = contentModified.getTime() - published.getTime() > 60_000;

  const bodyMedia: PostContentMedia[] = (post.body_media ?? []).map((entry) => ({
    file_id: entry.file_id,
    url: entry.url,
    alt_text: entry.alt_text,
    caption: entry.caption,
    credit: entry.credit,
  }));

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <ArticleJsonLd post={post} />
      <ReadingProgress targetId="article-body" />
      <PublicSiteHeader />
      <article className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <div className="min-w-0">
            <nav
              aria-label={t("breadcrumbAria")}
              className="flex items-center gap-1 text-sm text-slate-500"
            >
              <Link href="/" className="hover:text-[#123b70]">
                {t("backHome")}
              </Link>
              <ChevronRight className="size-4" aria-hidden="true" />
              <Link href="/blog" className="hover:text-[#123b70]">
                {t("navLabel")}
              </Link>
              <ChevronRight className="size-4" aria-hidden="true" />
              <Link
                href={`/blog?category=${post.editorial_category}`}
                className="underline-offset-4 hover:underline"
              >
                <TopicLabel category={post.editorial_category} className="text-sm" />
              </Link>
            </nav>

            <h1 className="mt-5 text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance text-slate-950 sm:text-4xl sm:leading-[1.2]">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-4 text-lg leading-8 text-slate-700">{post.excerpt}</p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-[#e8e2d8] py-3">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                {post.author_display_name && (
                  <span className="font-semibold text-slate-900">
                    {post.author_display_name}
                  </span>
                )}
                <time dateTime={post.published_at}>
                  {published.toLocaleDateString(dateLocale)}
                </time>
                {showUpdated && (
                  <time dateTime={post.content_modified_at || post.updated_at}>
                    ({t("updatedAt")} {contentModified.toLocaleDateString(dateLocale)})
                  </time>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" aria-hidden="true" /> {post.reading_minutes}{" "}
                  {t("minutes")}
                </span>
              </p>
              <ShareButton title={post.title} />
            </div>

            {post.cover && (
              <figure className="mt-8">
                <Image
                  src={postCoverUrl(post.cover.url)}
                  alt={post.cover.alt_text || post.title}
                  width={1200}
                  height={675}
                  unoptimized
                  priority
                  className="aspect-video w-full rounded-2xl bg-[#e9e2d6] object-cover"
                />
                {(post.cover.caption || post.cover.credit) && (
                  <figcaption className="mt-2 text-sm leading-6 text-slate-500">
                    {post.cover.caption}
                    {post.cover.credit && (
                      <span className="block text-xs text-slate-400">{post.cover.credit}</span>
                    )}
                  </figcaption>
                )}
              </figure>
            )}

            {showContents && (
              <details className="mt-8 rounded-md border border-[#e8e2d8] bg-white p-4 lg:hidden">
                <summary className="cursor-pointer font-semibold text-slate-950">
                  {t("contentsHeading")}
                </summary>
                <div className="mt-3">
                  <ArticleContents headings={headings} />
                </div>
              </details>
            )}

            <div id="article-body" className="mt-8">
              <PostContent content={post.content} media={bodyMedia} />
            </div>
          </div>

          <aside
            className="mt-12 flex flex-col gap-8 lg:sticky lg:top-8 lg:mt-0 lg:self-start"
            aria-label={t("articleAsideAria")}
          >
            {showContents && (
              <nav aria-labelledby="contents-heading" className="hidden lg:block">
                <h2
                  id="contents-heading"
                  className="mb-3 text-base font-semibold text-slate-950"
                >
                  {t("contentsHeading")}
                </h2>
                <ArticleContents headings={headings} />
              </nav>
            )}
            {sidebarPosts.length > 0 && (
              <section aria-labelledby="related-heading">
                <h2 id="related-heading" className="text-base font-semibold text-slate-950">
                  {t("relatedHeading")}
                </h2>
                <ul className="mt-3 flex flex-col gap-1">
                  {sidebarPosts.map((related) => (
                    <RelatedPostCard key={related.id} post={related} dateLocale={dateLocale} />
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>

        {nextUpPosts.length > 0 && (
          <section
            aria-labelledby="nextup-heading"
            className="mt-14 border-t border-[#e8e2d8] pt-8"
          >
            <h2 id="nextup-heading" className="text-lg font-semibold text-slate-950">
              {t("nextUpHeading")}
            </h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {nextUpPosts.map((related) => (
                <li key={related.id}>
                  <Link
                    href={postHref(related)}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                  >
                    <span className="relative block aspect-video w-full overflow-hidden bg-[#e9e2d6]">
                      {related.cover ? (
                        <Image
                          src={postCoverUrl(related.cover.url)}
                          alt={related.cover.alt_text || related.title}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="flex flex-1 flex-col gap-2 p-4">
                      <TopicLabel category={related.editorial_category} />
                      <span className="line-clamp-2 text-base leading-snug font-semibold text-slate-950 transition group-hover:text-[#123b70]">
                        {related.title}
                      </span>
                      {related.excerpt && (
                        <span className="line-clamp-2 text-sm leading-6 text-slate-500">
                          {related.excerpt}
                        </span>
                      )}
                      <span className="mt-auto text-xs text-slate-500">
                        {new Date(related.published_at).toLocaleDateString(dateLocale)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="bg-brand-navy mt-12 flex flex-col gap-5 rounded-2xl p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="max-w-xl text-xl leading-8 font-semibold text-balance">
            {t("readyCta")}
          </p>
          <Link
            href="/find-room"
            className="text-brand-navy hover:bg-brand-orange-soft inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-md bg-white px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:self-auto"
          >
            {t("viewListings")}
          </Link>
        </div>
      </article>
      <PublicSiteFooter />
    </main>
  );
}
