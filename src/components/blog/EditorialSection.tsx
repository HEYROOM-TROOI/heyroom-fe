import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import baseConfig from "@/lib/configs/base";
import type { PublicPostListItem } from "@/api/models/publicPostListItem";
import { PostMeta } from "./PostMeta";

function postCoverUrl(url: string): string {
  return new URL(url, baseConfig.backendDomain).toString();
}

function postHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`;
}

/**
 * Zone 5 — a vertical category module: section heading with "view all", a
 * medium lead with excerpt, and compact secondary cards. Rendered only when
 * the category has non-duplicated posts on page 1; the caller decides that.
 */
export async function EditorialSection({
  category,
  posts,
}: {
  category: string;
  posts: PublicPostListItem[];
}) {
  const t = await getTranslations("public.blog");
  if (posts.length === 0) return null;
  const [lead, ...secondary] = posts;
  const headingId = `section-${category.toLowerCase()}`;
  return (
    <section aria-labelledby={headingId} className="scroll-mt-24">
      <div className="flex items-center justify-between gap-4 border-b border-[#e8e2d8] pb-3">
        <h2 id={headingId} className="text-xl font-semibold tracking-[-0.02em] text-slate-950">
          {t(`category.${category}`)}
        </h2>
        <Link
          href={`/blog?category=${category}`}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#123b70] transition hover:text-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          {t("viewAll")} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <article className="group">
          <Link
            href={postHref(lead.slug)}
            className="relative block aspect-[16/9] overflow-hidden rounded-xl bg-[#e9e2d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            tabIndex={-1}
            aria-hidden="true"
          >
            {lead.cover ? (
              <Image
                src={postCoverUrl(lead.cover.url)}
                alt=""
                fill
                unoptimized
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-sm text-slate-500">
                {t("noCover")}
              </span>
            )}
          </Link>
          <h3 className="mt-4 text-lg leading-snug font-semibold text-slate-950">
            <Link href={postHref(lead.slug)} className="transition hover:text-[#123b70]">
              {lead.title}
            </Link>
          </h3>
          {lead.excerpt && (
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
              {lead.excerpt}
            </p>
          )}
          <div className="mt-3">
            <PostMeta
              author={lead.author_display_name}
              publishedAt={lead.published_at}
              readingMinutes={lead.reading_minutes}
              size="xs"
            />
          </div>
        </article>
        {secondary.length > 0 && (
          <div className="flex flex-col divide-y divide-[#e8e2d8]">
            {secondary.map((post) => (
              <article key={post.id} className="group py-4 first:pt-0 last:pb-0">
                <h4 className="line-clamp-2 text-base leading-snug font-semibold text-slate-950">
                  <Link href={postHref(post.slug)} className="transition hover:text-[#123b70]">
                    {post.title}
                  </Link>
                </h4>
                <div className="mt-2">
                  <PostMeta
                    author={post.author_display_name}
                    publishedAt={post.published_at}
                    readingMinutes={post.reading_minutes}
                    size="xs"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
