import { ArrowRight, Compass, Home } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BLOG_TOPICS } from "./BlogTopicNav";
import { BlogOwnerCta } from "./BlogOwnerCta";

/**
 * Zone 4 sidebar — small modules backed by real data only: the real topic
 * taxonomy, the existing find-room route and the capability-aware owner CTA.
 * Nothing here invents content to fill space.
 */
export async function BlogSidebar({ activeTopic }: { activeTopic: string }) {
  const t = await getTranslations("public.blog");
  return (
    <aside aria-label={t("sidebarAria")} className="flex flex-col gap-6">
      <nav
        aria-label={t("sidebarTopicsAria")}
        className="rounded-2xl border border-[#e8e2d8] bg-white p-5"
      >
        <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase">
          {t("sidebarTopicsTitle")}
        </h2>
        <ul className="mt-3 flex flex-col gap-1">
          {BLOG_TOPICS.map(({ key }) => (
            <li key={key || "all"}>
              <Link
                href={key ? `/blog?category=${key}` : "/blog"}
                aria-current={activeTopic === key ? "page" : undefined}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-[#f5f1e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] ${
                  activeTopic === key
                    ? "bg-[#f5f1e9] font-semibold text-[#123b70]"
                    : "text-slate-700"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Compass className="size-4 text-[#b85e15]" aria-hidden="true" />
                  {t(key ? `category.${key}` : "category.all")}
                </span>
                <ArrowRight className="size-4 text-slate-400" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link
        href="/find-room"
        className="flex items-start gap-3 rounded-2xl border border-[#e8e2d8] bg-[#f1eee7] p-5 transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#123b70] text-white">
          <Home className="size-4" aria-hidden="true" />
        </span>
        <span>
          <span className="block font-semibold text-slate-900">
            {t("sidebarFindRoomTitle")}
          </span>
          <span className="mt-1 block text-sm text-slate-600">{t("sidebarFindRoomBody")}</span>
        </span>
      </Link>

      <BlogOwnerCta />
    </aside>
  );
}
