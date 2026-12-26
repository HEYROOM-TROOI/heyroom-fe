import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { PublicPostListItem } from "@/api/models/publicPostListItem";
import { postHref } from "./post-links";
import { groupByStage } from "./renting-stages";

const PER_STAGE = 3;

/**
 * Way in for readers who come with a problem, not to browse the news: articles by the stage of
 * renting they are at. An index of titles, so an article may also appear in the lists around it.
 */
export async function RentingStages({ posts }: { posts: PublicPostListItem[] }) {
  const t = await getTranslations("public.blog.stages");
  const stages = groupByStage(posts, PER_STAGE);
  // Fewer than three stages reads as a broken sequence.
  if (stages.length < 3) return null;
  return (
    <section aria-labelledby="blog-stages-heading" className="bg-brand-navy text-white">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
        <h2
          id="blog-stages-heading"
          className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl"
        >
          {t("title")}
        </h2>
        <p className="mt-2 max-w-xl text-base leading-7 text-white/80">{t("subtitle")}</p>
        <ol className="-mx-5 mt-7 flex snap-x scroll-px-5 [scrollbar-width:none] gap-6 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-8 lg:overflow-visible lg:px-0">
          {stages.map((stage, index) => (
            <li
              key={stage.key}
              className="w-[78%] shrink-0 snap-start border-t-2 border-[#f6a12d] pt-4 sm:w-[44%] lg:w-auto"
            >
              <h3 className="text-lg font-semibold">
                {index + 1}. {t(stage.key)}
              </h3>
              <ul className="mt-2 divide-y divide-white/15">
                {stage.posts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={postHref(post)}
                      className="block py-3 text-sm leading-6 text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
