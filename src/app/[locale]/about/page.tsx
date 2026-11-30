import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  FileText,
  House,
  MessagesSquare,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link } from "@/i18n/navigation";
import { isAppLocale, routing } from "@/i18n/routing";
import siteUrl from "@/lib/configs/site-url";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";

const ABOUT_IMAGE = "/branding/about-heyroom-owner-laptop.png";
const ABOUT_IMAGE_URL = `${siteUrl}${ABOUT_IMAGE}`;
const ABOUT_LANGUAGES = Object.fromEntries(
  routing.locales.map((locale) => [locale, `/${locale}/about`]),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};

  const t = await getTranslations({ locale, namespace: "public.about" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  const imageAlt = t("heroImageAlt");

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/about`,
      languages: ABOUT_LANGUAGES,
    },
    openGraph: {
      type: "website",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      url: `${siteUrl}/${locale}/about`,
      siteName: "HeyRoom",
      title,
      description,
      images: [
        {
          url: ABOUT_IMAGE_URL,
          width: 1536,
          height: 1024,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ABOUT_IMAGE_URL],
    },
    // `index: true` here would override the global allow_indexing switch, so gate it.
    robots: indexingAllowed(await getPublicSiteSettings())
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

const JOURNEY_STEPS = ["discover", "request", "meet", "manage"] as const;

const CAPABILITIES = [
  { icon: House, key: "properties" },
  { icon: MessagesSquare, key: "listingsAndInquiries" },
  { icon: FileText, key: "rentalRecords" },
  { icon: ReceiptText, key: "billing" },
  { icon: ShieldCheck, key: "operations" },
] as const;

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();

  const t = await getTranslations({ locale, namespace: "public.about" });

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />

      <section className="border-b border-[#e8e2d8] bg-[#f5f1e9]">
        <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-11 sm:px-8 sm:py-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-10 lg:py-16">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#a75211] sm:text-sm">
              {t("heroEyebrow")}
            </p>
            <h1 className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.045em] text-[#152b43] sm:text-5xl lg:text-[3.65rem]">
              {t("pageTitle")}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {t("pageIntro")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/find-room"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                {t("heroRentersCta")}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/owner-application"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#c7c1b7] bg-white/70 px-5 py-3 text-sm font-semibold text-[#152b43] transition-colors hover:border-[#123b70] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                {t("heroOwnersCta")}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-4 max-w-lg text-xs leading-5 text-slate-500 sm:text-sm">
              {t("heroNote")}
            </p>
          </div>

          <figure className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-[0_24px_70px_-38px_rgba(18,59,112,0.45)] sm:rounded-[2rem]">
              <Image
                src={ABOUT_IMAGE}
                alt={t("heroImageAlt")}
                fill
                priority
                sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 620px"
                className="object-cover object-center"
              />
            </div>
            <figcaption className="mt-3 flex items-start gap-2 px-1 text-xs leading-5 text-slate-500 sm:text-sm">
              <span
                className="mt-0.5 inline-block size-2 shrink-0 rounded-full bg-[#b85e15]"
                aria-hidden="true"
              />
              {t("heroImageCaption")}
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        aria-labelledby="about-story"
        className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:px-8 sm:py-18 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-10 lg:py-24"
      >
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#a75211] sm:text-sm">
            {t("storyEyebrow")}
          </p>
          <h2
            id="about-story"
            className="mt-3 max-w-lg text-3xl leading-tight font-semibold tracking-[-0.04em] text-[#152b43] sm:text-4xl"
          >
            {t("storyTitle")}
          </h2>
        </div>
        <div className="max-w-2xl lg:pt-8">
          <p className="text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {t("storyBody")}
          </p>
          <a
            href="#about-journey"
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#123b70] underline decoration-[#c5d1df] decoration-2 underline-offset-4 hover:decoration-[#123b70] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
          >
            {t("storyLink")}
            <ArrowDownRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section
        aria-labelledby="about-audiences"
        className="border-y border-[#e8e2d8] bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-[#a75211] sm:text-sm">
              {t("audiencesEyebrow")}
            </p>
            <h2
              id="about-audiences"
              className="mt-3 text-3xl leading-tight font-semibold tracking-[-0.04em] text-[#152b43] sm:text-4xl"
            >
              {t("audiencesTitle")}
            </h2>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-2 md:gap-5">
            <article className="rounded-2xl border border-[#e8e2d8] bg-[#fbfaf7] p-6 sm:p-8">
              <p className="text-sm font-semibold text-[#a75211]">01 / {t("rentersLabel")}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#152b43]">
                {t("forTenantsTitle")}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {t("forTenantsBody")}
              </p>
              <ul className="mt-5 space-y-3">
                {["forTenantsPoint1", "forTenantsPoint2", "forTenantsPoint3"].map((key) => (
                  <li key={key} className="flex gap-3 text-sm leading-6 text-slate-600">
                    <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-[#123b70]">
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </span>
                    {t(key)}
                  </li>
                ))}
              </ul>
              <Link
                href="/find-room"
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                {t("forTenantsCta")}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </article>

            <article className="rounded-2xl bg-[#123b70] p-6 text-white sm:p-8">
              <p className="text-sm font-semibold text-[#ffd5a8]">02 / {t("ownersLabel")}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em]">
                {t("forOwnersTitle")}
              </h3>
              <p className="mt-3 text-sm leading-7 text-white/80 sm:text-base">
                {t("forOwnersBody")}
              </p>
              <ul className="mt-5 space-y-3">
                {["forOwnersPoint1", "forOwnersPoint2", "forOwnersPoint3"].map((key) => (
                  <li key={key} className="flex gap-3 text-sm leading-6 text-white/85">
                    <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#ffd5a8]">
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </span>
                    {t(key)}
                  </li>
                ))}
              </ul>
              <Link
                href="/owner-application"
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#123b70] transition-colors hover:bg-[#f5f1e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {t("forOwnersCta")}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section
        id="about-journey"
        aria-labelledby="about-journey-title"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-24"
      >
        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#a75211] sm:text-sm">
              {t("journeyEyebrow")}
            </p>
            <h2
              id="about-journey-title"
              className="mt-3 max-w-lg text-3xl leading-tight font-semibold tracking-[-0.04em] text-[#152b43] sm:text-4xl"
            >
              {t("journeyTitle")}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
              {t("journeyIntro")}
            </p>
          </div>

          <ol className="divide-y divide-[#e8e2d8] border-y border-[#e8e2d8]">
            {JOURNEY_STEPS.map((key, index) => (
              <li
                key={key}
                className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr] sm:gap-5"
              >
                <span className="pt-0.5 text-sm font-semibold text-[#b85e15] tabular-nums">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#152b43] sm:text-lg">
                    {t(`journey.${key}.title`)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600">
                    {t(`journey.${key}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-6 flex max-w-4xl items-start gap-3 rounded-xl border border-[#e8e2d8] bg-white px-4 py-4 text-sm leading-6 text-slate-600 sm:px-5">
          <ClipboardList
            className="mt-0.5 size-5 shrink-0 text-[#123b70]"
            aria-hidden="true"
          />
          {t("journeyNote")}
        </p>
      </section>

      <section
        aria-labelledby="about-capabilities"
        className="border-y border-[#e8e2d8] bg-[#f5f1e9]"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-18 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-10 lg:py-20">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#a75211] sm:text-sm">
              {t("capabilitiesEyebrow")}
            </p>
            <h2
              id="about-capabilities"
              className="mt-3 max-w-md text-3xl leading-tight font-semibold tracking-[-0.04em] text-[#152b43] sm:text-4xl"
            >
              {t("featuresTitle")}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-600 sm:text-base">
              {t("featuresIntro")}
            </p>
          </div>

          <div className="divide-y divide-[#ddd6ca] border-y border-[#ddd6ca]">
            {CAPABILITIES.map(({ icon: Icon, key }, index) => (
              <article
                key={key}
                className="grid gap-3 py-5 sm:grid-cols-[2.5rem_1fr] sm:gap-4"
              >
                <div className="flex items-center gap-3 sm:block">
                  <span className="text-xs font-semibold text-[#a75211] tabular-nums">
                    0{index + 1}
                  </span>
                  <Icon className="size-5 text-[#123b70] sm:mt-3" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#152b43] sm:text-lg">
                    {t(`features.${key}.title`)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600">
                    {t(`features.${key}.body`)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-closing-title"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-20"
      >
        <div className="rounded-[1.75rem] bg-[#123b70] px-6 py-8 text-white sm:rounded-[2rem] sm:px-10 sm:py-11 lg:flex lg:items-end lg:justify-between lg:gap-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-[#ffd5a8] sm:text-sm">
              {t("closingEyebrow")}
            </p>
            <h2
              id="about-closing-title"
              className="mt-3 text-3xl leading-tight font-semibold tracking-[-0.04em] sm:text-4xl"
            >
              {t("closingTitle")}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              {t("closingBody")}
            </p>
          </div>
          <div className="mt-6 flex shrink-0 flex-wrap gap-3 lg:mt-0">
            <Link
              href="/find-room"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#123b70] transition-colors hover:bg-[#f5f1e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("heroRentersCta")}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/owner-application"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/45 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("heroOwnersCta")}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
          <span>{t("furtherReading")}</span>
          <Link
            href="/blog"
            className="font-medium text-[#123b70] underline decoration-[#c5d1df] underline-offset-4 hover:decoration-[#123b70] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
          >
            {t("articlesCta")}
          </Link>
          <Link
            href="/privacy-policy"
            className="font-medium text-[#123b70] underline decoration-[#c5d1df] underline-offset-4 hover:decoration-[#123b70] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
          >
            {t("privacyCta")}
          </Link>
        </div>
      </section>

      <PublicSiteFooter />
    </main>
  );
}
