import { Newspaper, Sparkles, Wrench } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const TOPICS = [
  { key: "", icon: Newspaper },
  { key: "NEWS", icon: Newspaper },
  { key: "RENTAL_SKILL", icon: Wrench },
  { key: "EXPERIENCE", icon: Sparkles },
] as const;

export type BlogTopic = (typeof TOPICS)[number]["key"];

export const BLOG_TOPICS = TOPICS;

export function topicHref(topic: BlogTopic, page = 1): string {
  const params = new URLSearchParams();
  if (topic) params.set("category", topic);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

/**
 * Category navigation for the blog (Zone 1). The selected topic is marked with
 * `aria-current="page"` so screen readers announce it — colour alone never
 * carries the state. Switching topic resets to page 1 and drops the search
 * query: the reader picked a topic, not a refined search.
 */
export async function BlogTopicNav({ active }: { active: BlogTopic }) {
  const t = await getTranslations("public.blog");
  return (
    <nav aria-label={t("topicNavAria")} className="flex flex-wrap gap-2">
      {TOPICS.map(({ key, icon: Icon }) => (
        <Link
          key={key || "all"}
          href={topicHref(key)}
          aria-current={active === key ? "page" : undefined}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] ${
            active === key
              ? "border-[#123b70] bg-[#123b70] text-white"
              : "border-slate-300 bg-white text-slate-700 hover:border-[#123b70] hover:text-[#123b70]"
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
          {t(key ? `category.${key}` : "category.all")}
        </Link>
      ))}
    </nav>
  );
}
