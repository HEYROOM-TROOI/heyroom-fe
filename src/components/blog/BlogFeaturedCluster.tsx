import { Fragment } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { PublicPostListItem } from "@/api/models/publicPostListItem";
import { cn } from "@/lib/utils";
import { PostMeta } from "./PostMeta";
import { postCoverUrl, postHref } from "./post-links";
import { TopicLabel } from "./TopicLabel";

/**
 * Zone 2 — lead story plus compact secondary stories. The lead is the newest
 * published post (system-selected fallback per Task 46 §12); secondary items
 * follow newest-first. No "hot"/view-count badges: HeyRoom does not measure
 * engagement, so none is shown.
 */
export async function BlogFeaturedCluster({
  lead,
  secondary,
}: {
  lead: PublicPostListItem;
  secondary: PublicPostListItem[];
}) {
  const t = await getTranslations("public.blog");
  return (
    <section aria-labelledby="blog-featured-heading" className="scroll-mt-24">
      <h2 id="blog-featured-heading" className="sr-only">
        {t("featuredHeading")}
      </h2>
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Lead story — about 7 columns on desktop */}
        <article className="group lg:col-span-7">
          <Link
            href={postHref(lead)}
            className="relative block aspect-[16/9] overflow-hidden rounded-2xl bg-[#e9e2d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            {lead.cover ? (
              <Image
                src={postCoverUrl(lead.cover.url)}
                alt={lead.title}
                fill
                priority
                unoptimized
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-[1.02]"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-sm text-slate-500">
                {t("noCover")}
              </span>
            )}
          </Link>
          <TopicLabel category={lead.editorial_category} className="mt-5 text-sm" />
          <h3 className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.02em] text-slate-950 sm:text-3xl">
            <Link href={postHref(lead)} className="transition hover:text-[#123b70]">
              {lead.title}
            </Link>
          </h3>
          {lead.excerpt && (
            <p className="mt-3 line-clamp-3 text-base leading-7 text-slate-600">
              {lead.excerpt}
            </p>
          )}
          <div className="mt-4">
            <PostMeta
              author={lead.author_display_name}
              publishedAt={lead.published_at}
              readingMinutes={lead.reading_minutes}
            />
          </div>
        </article>

        {/* Secondary stories — about 5 columns */}
        {secondary.length > 0 && (
          <div
            className={cn(
              "flex flex-col gap-4 lg:col-span-5",
              // A full column ends level with the lead story; a short one stays at the top.
              secondary.length > 3 && "lg:justify-between",
            )}
          >
            {secondary.map((post, index) => (
              <Fragment key={post.id}>
                {index > 0 && <hr className="border-[#e8e2d8]" />}
                <article className="group flex gap-4">
                  <Link
                    href={postHref(post)}
                    className="relative hidden h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-[#e9e2d6] sm:block"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    {post.cover ? (
                      <Image
                        src={postCoverUrl(post.cover.url)}
                        alt=""
                        fill
                        unoptimized
                        sizes="112px"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-[10px] text-slate-400">
                        {t("noCover")}
                      </span>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <TopicLabel category={post.editorial_category} />
                    <h4 className="mt-1 line-clamp-2 text-base leading-snug font-semibold text-slate-950">
                      <Link href={postHref(post)} className="transition hover:text-[#123b70]">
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
                  </div>
                </article>
              </Fragment>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
