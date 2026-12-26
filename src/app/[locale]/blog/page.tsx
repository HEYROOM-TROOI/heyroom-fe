import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { paginationItems } from "@/components/public-site/pagination-items";
import { BlogTopicNav } from "@/components/blog/BlogTopicNav";
import type { BlogTopic } from "@/components/blog/blog-topics";
import { BlogSearchForm } from "@/components/blog/BlogSearchForm";
import { BlogFeaturedCluster } from "@/components/blog/BlogFeaturedCluster";
import { LatestPostsFeed } from "@/components/blog/LatestPostsFeed";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { EditorialSection } from "@/components/blog/EditorialSection";
import { RentingStages } from "@/components/blog/RentingStages";
import baseConfig from "@/lib/configs/base";
import { cn } from "@/lib/utils";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";
import type { PublicPostListResponse } from "@/api/models/publicPostListResponse";
import type { PublicPostListItem } from "@/api/models/publicPostListItem";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.blog");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/blog" },
    // `index: true` here would override the global allow_indexing switch, so gate it.
    robots: indexingAllowed(await getPublicSiteSettings())
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

const CONTAINER = "mx-auto max-w-7xl px-5 sm:px-8 lg:px-10";
const FEED_PAGE_SIZE = 12;
const SECTION_PAGE_SIZE = 4;

type BlogPost = PublicPostListItem;

type ListPayload = { count: number; rows: BlogPost[] } | null;

function postListUrl(params: Record<string, string | number>): string {
  const search = new URLSearchParams({ pageSize: String(FEED_PAGE_SIZE) });
  for (const [key, value] of Object.entries(params)) {
    if (value !== "" && value !== 0) search.set(key, String(value));
  }
  return `${baseConfig.backendDomain}/api/v1/public/posts?${search}`;
}

async function fetchPostList(
  params: Record<string, string | number>,
  revalidate = 30,
): Promise<ListPayload> {
  try {
    const response = await fetch(postListUrl(params), { next: { revalidate } });
    if (!response.ok) return null;
    const payload = (await response.json()) as PublicPostListResponse;
    if (!payload.success || !payload.data) return null;
    return payload.data;
  } catch {
    return null;
  }
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string; q?: string }>;
}) {
  const t = await getTranslations("public.blog");
  const { page: pageParam, category: categoryParam, q: qParam } = await searchParams;

  const topic: BlogTopic = ["NEWS", "RENTAL_SKILL", "EXPERIENCE"].includes(categoryParam ?? "")
    ? (categoryParam as Exclude<BlogTopic, "">)
    : "";
  const page = Math.max(1, Number(pageParam) || 1);
  const query = (qParam ?? "").trim().slice(0, 120);

  // Zone state machine (Task 46 §3):
  //  - full     — page 1, no query, no topic: hero cluster + feed + sidebar + sections
  //  - category — page 1, one topic, no query: topic hero + topic feed + sidebar
  //  - compact  — search results or page ≥ 2: a lean result list + sidebar
  const mode: "full" | "category" | "compact" =
    page === 1 && !query && !topic ? "full" : page === 1 && !query ? "category" : "compact";

  const mainList = await fetchPostList({ page, category: topic, q: query });
  // The stage index looks at every article, not only the ones on this page.
  const allPosts =
    mode === "full" ? ((await fetchPostList({ pageSize: 50 }, 300))?.rows ?? []) : [];
  const locale = await getLocale();
  const otherLanguage = mainList?.rows.some((post) => post.locale !== locale) ?? false;

  // Category modules only exist on page 1 of the unfiltered view, and every
  // story already presented above is excluded so no post repeats on the page.
  const sectionTopics =
    mode === "full" ? (["NEWS", "RENTAL_SKILL", "EXPERIENCE"] as const) : [];
  // Five compact stories fill the column beside the lead story down to its last line.
  const secondaryCount = mode === "full" ? 5 : 2;
  const shownIds = new Set<string>();
  if (mode !== "compact" && mainList) {
    // Everything the featured cluster renders (lead + secondary) must be
    // excluded from the feed below, or the cluster's last secondary story is
    // repeated as the first feed row.
    for (const post of mainList.rows.slice(0, 1 + secondaryCount)) shownIds.add(post.id);
  }
  const sectionLists = await Promise.all(
    sectionTopics.map((category) =>
      fetchPostList({ page: 1, category, pageSize: SECTION_PAGE_SIZE }, 60),
    ),
  );

  const feedPosts =
    mainList === null
      ? []
      : mode === "compact"
        ? mainList.rows
        : mainList.rows.filter((post) => !shownIds.has(post.id));
  // A small topic fits entirely in the cluster: go on with other topics instead of an empty list.
  const otherTopics =
    mode === "category" && feedPosts.length === 0
      ? ((await fetchPostList({}))?.rows ?? [])
          .filter((post) => post.editorial_category !== topic)
          .slice(0, 5)
      : [];
  const pageCount = mainList ? Math.max(1, Math.ceil(mainList.count / FEED_PAGE_SIZE)) : 1;

  // Zone 5 dedupe must cover EVERY story presented earlier on the page — the
  // featured cluster AND the page-1 feed rows — so no post repeats across zones.
  const sectionExclusions = new Set(shownIds);
  for (const post of feedPosts) sectionExclusions.add(post.id);
  const sections = sectionTopics
    .map((category, index) => ({
      category,
      posts: (sectionLists[index]?.rows ?? []).filter(
        (post) => !sectionExclusions.has(post.id),
      ),
    }))
    // One story would leave half of the two-column module empty.
    .filter((section) => section.posts.length > 1);

  const listHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (topic) params.set("category", topic);
    if (query) params.set("q", query);
    if (targetPage > 1) params.set("page", String(targetPage));
    const searchString = params.toString();
    return searchString ? `/blog?${searchString}` : "/blog";
  };

  const hasActiveFilters = Boolean(topic || query || page > 1);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />

      {/* Zone 1 — page identity, topic navigation and search */}
      <section className="border-b border-[#e8e2d8] bg-[#f5f1e9]">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8 lg:px-10 lg:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="min-w-0">
              <h1 className="text-3xl leading-tight font-semibold tracking-tight text-[#123b70] sm:text-4xl">
                {t(topic ? `category.${topic}` : "pageTitle")}
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
                {t(`intro.${topic || "all"}`)}
              </p>
            </div>
            <BlogSearchForm activeCategory={topic} currentQuery={query} />
          </div>
          <div className="mt-5">
            <BlogTopicNav active={topic} />
          </div>
          {otherLanguage && (
            <p className="mt-4 text-sm text-slate-600">{t("otherLanguageNote")}</p>
          )}
        </div>
      </section>

      {mainList === null || mainList.rows.length === 0 ? (
        <div className={CONTAINER}>
          {mainList === null ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <p role="alert" className="text-sm text-slate-600">
                {t("loadError")}
              </p>
              <Link
                href="/blog"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70]"
              >
                {t("retry")}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <p className="text-sm text-slate-600">{t("empty")}</p>
              {hasActiveFilters && (
                <Link
                  href="/blog"
                  className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70]"
                >
                  {t("clearFilters")}
                </Link>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Zone 2 — featured cluster (page 1, unfiltered: newest lead; or
                topic view: newest story of the chosen topic) */}
          {mode !== "compact" && (
            <div className={`${CONTAINER} pt-6 pb-10 lg:pt-8`}>
              <BlogFeaturedCluster
                lead={mainList.rows[0]}
                secondary={mainList.rows.slice(1, 1 + secondaryCount)}
              />
            </div>
          )}

          {/* Zone 3 — articles by renting stage (page 1, unfiltered) */}
          {mode === "full" && <RentingStages posts={allPosts} />}

          {/* Zone 4 — latest feed + sidebar */}
          <div className={CONTAINER}>
            <div
              className={cn(
                "grid gap-8 py-10 lg:grid-cols-12 lg:gap-10",
                mode === "category" && "border-t border-[#e8e2d8]",
              )}
            >
              <div className="lg:col-span-8">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-slate-950">
                  {t(
                    query
                      ? "searchResultsHeading"
                      : otherTopics.length > 0
                        ? "otherTopicsHeading"
                        : "feedHeading",
                  )}
                </h2>
                <div className="mt-6">
                  <LatestPostsFeed posts={otherTopics.length > 0 ? otherTopics : feedPosts} />
                </div>

                {pageCount > 1 && (
                  <nav
                    aria-label={t("paginationAria")}
                    className="mt-10 flex flex-wrap items-center justify-center gap-2 border-t border-[#e8e2d8] pt-8"
                  >
                    {paginationItems(page, pageCount).map((item, index) =>
                      item === "ellipsis" ? (
                        <span
                          key={`ellipsis-${index}`}
                          className="px-2 text-sm text-slate-500"
                        >
                          …
                        </span>
                      ) : item === page ? (
                        <span
                          key={item}
                          aria-current="page"
                          className="inline-flex size-10 items-center justify-center rounded-full bg-[#123b70] text-sm font-semibold text-white"
                        >
                          {item}
                        </span>
                      ) : (
                        <Link
                          key={item}
                          href={listHref(item)}
                          className="inline-flex size-10 items-center justify-center rounded-full border border-slate-300 bg-white text-sm font-medium text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70]"
                        >
                          {item}
                        </Link>
                      ),
                    )}
                  </nav>
                )}
              </div>
              <div className="lg:col-span-4">
                <BlogSidebar />
              </div>
            </div>

            {/* Zone 5 — vertical category modules (page 1, unfiltered, only
                when a topic still has unseen stories) */}
            {sections.length > 0 && (
              <div className="flex flex-col gap-8 border-t border-[#e8e2d8] py-10">
                {sections.map((section) => (
                  <EditorialSection
                    key={section.category}
                    category={section.category}
                    posts={section.posts}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
      <PublicSiteFooter />
    </main>
  );
}
