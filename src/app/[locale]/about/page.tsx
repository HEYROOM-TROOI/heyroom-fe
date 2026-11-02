import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import {
  Building2,
  ClipboardCheck,
  FileText,
  Heart,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.about");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/about" },
    robots: { index: true, follow: true },
  };
}

const FEATURES = [
  {
    icon: Building2,
    key: "properties",
  },
  {
    icon: ClipboardCheck,
    key: "listings",
  },
  {
    icon: MessageCircle,
    key: "inquiries",
  },
  {
    icon: FileText,
    key: "contracts",
  },
  {
    icon: ReceiptText,
    key: "billing",
  },
  {
    icon: ShieldCheck,
    key: "audit",
  },
] as const;

export default async function AboutPage() {
  const t = await getTranslations("public.about");

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="border-b border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          <h1 className="max-w-3xl text-4xl leading-tight font-semibold tracking-[-0.04em] text-slate-950 sm:text-5xl">
            {t("pageTitle")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{t("pageIntro")}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-[#e8e2d8] bg-white p-7">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-950">
              <Users className="size-5 text-[#b85e15]" aria-hidden="true" />
              {t("forTenantsTitle")}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{t("forTenantsBody")}</p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-[#123b70] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
            >
              {t("forTenantsCta")}
            </Link>
          </section>
          <section className="rounded-2xl border border-[#e8e2d8] bg-white p-7">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-950">
              <Heart className="size-5 text-[#b85e15]" aria-hidden="true" />
              {t("forOwnersTitle")}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{t("forOwnersBody")}</p>
            <Link
              href="/owner-application"
              className="mt-5 inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-slate-400"
            >
              {t("forOwnersCta")}
            </Link>
          </section>
        </div>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {t("featuresTitle")}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, key }) => (
              <div key={key} className="rounded-xl border border-[#e8e2d8] bg-white p-5">
                <Icon className="size-5 text-[#123b70]" aria-hidden="true" />
                <h3 className="mt-3 text-base font-semibold text-slate-950">
                  {t(`features.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {t(`features.${key}.body`)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#e8e2d8] bg-white p-7">
          <h2 className="text-xl font-semibold text-slate-950">{t("articlesTitle")}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">{t("articlesBody")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/blog"
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-[#123b70] hover:text-[#123b70]"
            >
              {t("articlesCta")}
            </Link>
            <Link
              href="/privacy-policy"
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
            >
              {t("privacyCta")}
            </Link>
          </div>
        </section>
      </div>
      <PublicSiteFooter />
    </main>
  );
}
