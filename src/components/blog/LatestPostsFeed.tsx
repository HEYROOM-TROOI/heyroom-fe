import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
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
 * Zone 4 — "Mới cập nhật" feed, newest first. Rows use a consistent thumbnail
 * ratio with a labelled fallback. On page 1 of the unfiltered view the caller
 * removes the stories already shown in the featured cluster, so no post is
 * duplicated within one viewport.
 */
export async function LatestPostsFeed({
  posts,
  categoryLabel,
  headingId,
}: {
  posts: PublicPostListItem[];
  categoryLabel: (category: string) => string;
  headingId?: string;
}) {
  const t = await getTranslations("public.blog");
  if (posts.length === 0) {
    return (
      <p className="rounded-2xl border border-[#e8e2d8] bg-white p-8 text-center text-sm text-slate-600">
        {t("feedEmpty")}
      </p>
    );
  }
  return (
    <div className="flex flex-col divide-y divide-[#e8e2d8]">
      {posts.map((post) => (
        <article key={post.id} className="group flex gap-4 py-6 first:pt-0 last:pb-0">
          <Link
            href={postHref(post.slug)}
            className="relative block aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-xl bg-[#e9e2d6] sm:w-40"
            tabIndex={-1}
            aria-hidden="true"
          >
            {post.cover ? (
              <Image
                src={postCoverUrl(post.cover.url)}
                alt=""
                fill
                unoptimized
                sizes="(min-width: 640px) 160px, 128px"
                className="object-cover transition duration-500 group-hover:scale-[1.04]"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-[10px] text-slate-400">
                {t("noCover")}
              </span>
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-wide text-[#b85e15] uppercase">
              {categoryLabel(post.editorial_category)}
            </p>
            <h3
              id={headingId}
              className="mt-1 text-lg leading-snug font-semibold text-slate-950"
            >
              <Link href={postHref(post.slug)} className="transition hover:text-[#123b70]">
                {post.title}
              </Link>
            </h3>
            {post.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                {post.excerpt}
              </p>
            )}
            <div className="mt-2">
              <PostMeta
                author={post.author_display_name}
                publishedAt={post.published_at}
                readingMinutes={post.reading_minutes}
                size="xs"
              />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
