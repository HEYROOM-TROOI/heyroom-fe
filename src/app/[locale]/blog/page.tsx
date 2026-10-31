import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Check, CircleHelp, ClipboardCheck, ReceiptText } from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.blog");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

/** Anchor ids are part of URLs — kept stable; copy lives in the catalog. */
const guides = [
  { id: "checklist-xem-phong", icon: ClipboardCheck, key: "checklist" },
  { id: "chi-phi-thue", icon: ReceiptText, key: "fees" },
  { id: "buoi-gap", icon: CircleHelp, key: "meeting" },
] as const;

type GuideKey = (typeof guides)[number]["key"];

type GuideContent = { title: string; intro: string; points: string[] };

export default async function RentalGuidePage() {
  const t = await getTranslations("public.blog");
  const guidesContent = t.raw("guides") as Record<GuideKey, GuideContent>;

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="border-b border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
          >
            <ArrowLeft className="size-4" /> {t("backHome")}
          </Link>
          <h1 className="mt-6 max-w-3xl text-4xl leading-tight font-semibold tracking-[-0.04em] text-slate-950 sm:text-5xl">
            {t("pageTitle")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{t("pageIntro")}</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <nav
          aria-label={t("tocAria")}
          className="flex flex-wrap gap-2 border-b border-[#e8e2d8] pb-6"
        >
          {guides.map(({ id, key }) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-[#123b70] hover:text-[#123b70]"
            >
              {guidesContent[key].title}
            </a>
          ))}
        </nav>
        <div className="divide-y divide-[#e8e2d8]">
          {guides.map(({ id, icon: Icon, key }) => {
            const content = guidesContent[key];
            return (
              <article key={id} id={id} className="scroll-mt-8 py-9 sm:py-11">
                <div className="grid gap-5 md:grid-cols-[0.75fr_1.25fr] md:gap-12">
                  <div>
                    <Icon className="size-6 text-[#b85e15]" />
                    <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                      {content.title}
                    </h2>
                    <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
                      {content.intro}
                    </p>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {content.points.map((point) => (
                      <li
                        key={point}
                        className="flex gap-3 border-t border-slate-300 py-3 text-sm leading-6 text-slate-700"
                      >
                        <Check className="mt-1 size-4 shrink-0 text-[#25644d]" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-4 flex flex-col gap-4 border-t border-[#e8e2d8] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">{t("readyCta")}</p>
          <Link
            href="/find-room"
            className="inline-flex items-center justify-center rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
          >
            {t("viewListings")} <ArrowLeft className="ml-2 size-4 rotate-180" />
          </Link>
        </div>
      </div>
      <PublicSiteFooter />
    </main>
  );
}
