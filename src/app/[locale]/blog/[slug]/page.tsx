import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PostContent } from "@/components/public-site/PostContent";
import baseConfig from "@/lib/configs/base";
import type { PublicPostDetailResponse } from "@/api/models/publicPostDetailResponse";
import type { PublicPostDetail } from "@/api/models/publicPostDetail";
import type { PublicPostListResponse } from "@/api/models/publicPostListResponse";
import type { PublicPostListItem } from "@/api/models/publicPostListItem";

/** "Bài cùng chủ đề" — newest stories of the same category, minus the current one. */
async function fetchRelatedPosts(
  category: string,
  excludeSlug: string,
): Promise<PublicPostListItem[]> {
  try {
    const params = new URLSearchParams({ page: "1", pageSize: "4", category });
    const response = await fetch(`${baseConfig.backendDomain}/api/v1/public/posts?${params}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as PublicPostListResponse;
    if (!payload.success || !payload.data) return [];
    return payload.data.rows.filter((row) => row.slug !== excludeSlug).slice(0, 3);
  } catch {
    return [];
  }
}

function postCoverUrl(url: string): string {
  return new URL(url, baseConfig.backendDomain).toString();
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
  const post = await fetchPost(decodeURIComponent(slug));
  if (!post) {
    return {
      title: t("metaNotFound"),
      robots: { index: false, follow: false },
    };
  }

  const description = post.excerpt || t("metaDescription");
  return {
    title: post.title,
    description: description.slice(0, 160),
    alternates: { canonical: `/blog/${encodeURIComponent(post.slug)}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: post.title,
      description: description.slice(0, 160),
      type: "article",
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      ...(post.cover ? { images: [postCoverUrl(post.cover.url)] } : {}),
    },
  };
}

/** Article structured data mirrors exactly what the page renders. */
function ArticleJsonLd({ post }: { post: PublicPostDetail }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    ...(post.excerpt ? { description: post.excerpt } : {}),
    ...(post.cover ? { image: [postCoverUrl(post.cover.url)] } : {}),
    datePublished: post.published_at,
    dateModified: post.updated_at,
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

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations("public.blog");
  const post = await fetchPost(decodeURIComponent(slug));
  if (!post) notFound();
  const relatedPosts = await fetchRelatedPosts(post.editorial_category, post.slug);

  const published = new Date(post.published_at);
  const updated = new Date(post.updated_at);
  const showUpdated = updated.getTime() - published.getTime() > 60_000;

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <ArticleJsonLd post={post} />
      <PublicSiteHeader />
      <article className="mx-auto max-w-3xl px-5 py-10 sm:px-8 lg:py-14">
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
          <span aria-current="page" className="max-w-[50vw] truncate text-slate-700">
            {post.title}
          </span>
        </nav>

        <p className="mt-6 text-xs font-semibold tracking-wide text-[#b85e15] uppercase">
          {t(`category.${post.editorial_category}`)}
        </p>
        <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
          {post.author_display_name && <span>{post.author_display_name}</span>}
          <time dateTime={post.published_at}>{published.toLocaleDateString("vi-VN")}</time>
          {showUpdated && (
            <time dateTime={post.updated_at}>
              ({t("updatedAt")} {updated.toLocaleDateString("vi-VN")})
            </time>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" /> {post.reading_minutes}{" "}
            {t("minutes")}
          </span>
        </p>

        {post.cover && (
          <Image
            src={postCoverUrl(post.cover.url)}
            alt={post.title}
            width={1200}
            height={675}
            unoptimized
            priority
            className="mt-8 aspect-video w-full rounded-2xl bg-[#e9e2d6] object-cover"
          />
        )}

        <div className="mt-8">
          <PostContent content={post.content} />
        </div>

        {relatedPosts.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="mt-12 border-t border-[#e8e2d8] pt-8"
          >
            <h2 id="related-heading" className="text-lg font-semibold text-slate-950">
              {t("relatedHeading")}
            </h2>
            <ul className="mt-4 flex flex-col divide-y divide-[#e8e2d8]">
              {relatedPosts.map((related) => (
                <li key={related.id} className="py-3">
                  <Link
                    href={`/blog/${encodeURIComponent(related.slug)}`}
                    className="group flex flex-col gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                  >
                    <span className="text-[11px] font-semibold tracking-wide text-[#b85e15] uppercase">
                      {t(`category.${related.editorial_category}`)}
                    </span>
                    <span className="text-base leading-snug font-semibold text-slate-950 transition group-hover:text-[#123b70]">
                      {related.title}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(related.published_at).toLocaleDateString("vi-VN")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-12 rounded-2xl border border-[#e8e2d8] bg-white p-6">
          <p className="text-sm leading-6 text-slate-600">{t("readyCta")}</p>
          <Link
            href="/find-room"
            className="mt-4 inline-flex items-center justify-center rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
          >
            {t("viewListings")}
          </Link>
        </div>
      </article>
      <PublicSiteFooter />
    </main>
  );
}
