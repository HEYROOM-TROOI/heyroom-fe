import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { AmbientVideo } from "@/components/about/AmbientVideo";
import { MeterModels } from "@/components/about/MeterModels";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link } from "@/i18n/navigation";
import { isAppLocale, routing } from "@/i18n/routing";
import siteUrl from "@/lib/configs/site-url";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";

const ABOUT_IMAGE = "/about/og.jpg";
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
  const imageAlt = t("teamAlt");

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
          width: 1200,
          height: 630,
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

const QUESTIONS = ["power", "deposit", "contract"] as const;
const LINES = [1, 2, 3] as const;
const NEVER = ["hold", "charge", "renew"] as const;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
const lightButton =
  "inline-flex min-h-12 items-center rounded-md bg-white px-6 text-sm font-semibold text-[#123b70] transition-colors hover:bg-[#e8f1fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const ghostButton =
  "inline-flex min-h-12 items-center rounded-md border border-white/45 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const h2 =
  "text-3xl leading-[1.15] font-semibold tracking-[-0.035em] text-balance text-[#152b43] sm:text-4xl";
const container = "mx-auto max-w-7xl px-5 sm:px-8 lg:px-10";

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();

  const t = await getTranslations({ locale, namespace: "public.about" });
  const footer = (await getPublicSiteSettings())?.value.public_footer;
  const company = footer?.legal?.company_name;
  const phone = footer?.contact?.phone;
  const email = footer?.contact?.email;
  const videoLabels = { pause: t("video.pause"), play: t("video.play") };

  const pageUrl = `${siteUrl}/${locale}/about`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": pageUrl,
        url: pageUrl,
        name: t("metaTitle"),
        description: t("metaDescription"),
        inLanguage: locale,
        primaryImageOfPage: ABOUT_IMAGE_URL,
        mainEntity: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "HeyRoom",
        ...(company && { legalName: company }),
        slogan: t("slogan"),
        url: siteUrl,
        logo: `${siteUrl}/ThumnailSeo.png`,
        image: ABOUT_IMAGE_URL,
        ...((phone || email) && {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            ...(phone && { telephone: phone.replace(/^0/, "+84") }),
            ...(email && { email }),
            areaServed: "VN",
            availableLanguage: ["vi", "en"],
          },
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: t("breadcrumbHome"), item: `${siteUrl}/${locale}` },
          { name: t("breadcrumbAbout"), item: pageUrl },
        ].map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-700">
      <PublicSiteHeader overlay />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* One film behind everything: the navy sheet over it is cut out in the shape of "Trọ ơi!". */}
      <section
        aria-labelledby="about-heading"
        className="relative isolate [--word-top:calc(7rem+env(safe-area-inset-top))] [--word:min(82vw,40rem)] lg:[--word-top:6.25rem]"
      >
        <div className="absolute inset-x-0 top-0 bottom-[calc(min(100vw,80rem)*0.3)] -z-10 overflow-hidden bg-[#0b2545]">
          <Image
            src="/about/hero-poster.webp"
            alt=""
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover"
          />
          <AmbientVideo
            src="/about/hero.mp4"
            smallSrc="/about/hero-small.mp4"
            labels={videoLabels}
            buttonClassName="right-2 top-[calc(4.25rem+env(safe-area-inset-top))]"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,35,69,0.9),rgba(8,35,69,0.84)_45%,rgba(8,35,69,0.88))] [mask-image:url(/about/tro-oi.svg),linear-gradient(#000,#000)] [mask-composite:exclude] [mask-size:var(--word)_auto,100%_100%] [mask-position:50%_var(--word-top),0_0] [mask-repeat:no-repeat]" />
        </div>

        <div className={`${container} text-center text-white`}>
          <h1
            id="about-heading"
            className="mx-auto max-w-6xl pt-[calc(var(--word-top)+var(--word)*0.3213+1.75rem)] text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-[2.75rem]"
          >
            <span className="sr-only">{t("slogan")} </span>
            {t("title")}
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-base leading-7 text-pretty text-white/90 sm:text-lg sm:leading-8 lg:mt-4">
            {t("intro")}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/find-room" className={lightButton}>
              {t("findRoom")}
            </Link>
            <Link href="/owner-application" className={ghostButton}>
              {t("listRoom")}
            </Link>
          </div>
        </div>

        <figure className={`${container} mt-9 lg:mt-10`}>
          <Image
            src="/about/heyroom-team.webp"
            alt={t("teamAlt")}
            width={2048}
            height={1536}
            priority
            sizes="(max-width: 1279px) 94vw, 1200px"
            className="aspect-[4/3] w-full rounded-lg border-4 border-white bg-white object-cover object-[50%_60%] shadow-[0_24px_60px_-30px_rgba(8,35,69,0.55)] sm:aspect-video sm:border-8"
          />
          <figcaption className="mt-3 text-sm text-slate-500">{t("teamCaption")}</figcaption>
        </figure>
      </section>

      <section
        aria-labelledby="about-why"
        className={`${container} grid gap-6 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 lg:py-24`}
      >
        <h2 id="about-why" className={h2}>
          {t("why.title")}
        </h2>
        <div className="max-w-2xl space-y-5 text-base leading-7 sm:text-lg sm:leading-8">
          <p>{t("why.p1")}</p>
          <p className="font-medium text-[#152b43]">{t("why.p2")}</p>
        </div>
      </section>

      <section
        aria-labelledby="about-questions"
        className="border-y border-[#e8e2d8] bg-white"
      >
        <div className={`${container} py-16 lg:py-24`}>
          <h2 id="about-questions" className={h2}>
            {t("questions.title")}
          </h2>
          <div className="mt-8 divide-y divide-[#e8e2d8] lg:mt-12">
            {QUESTIONS.map((key) => (
              <article
                key={key}
                className="grid gap-5 py-8 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-center lg:gap-20 lg:py-10"
              >
                <div className="max-w-2xl">
                  <h3 className="text-xl leading-8 font-semibold tracking-[-0.02em] text-[#a75211] sm:text-2xl">
                    {t(`questions.${key}.q`)}
                  </h3>
                  <p className="mt-2 text-base leading-7">{t(`questions.${key}.a`)}</p>
                </div>
                <div className="rounded-md border border-[#e8e2d8] bg-[#fbfaf7] px-5 pt-3 pb-4">
                  <p className="text-xs text-slate-500">{t("questions.example")}</p>
                  <dl className="mt-1.5 text-sm">
                    {LINES.map((line) => (
                      <div
                        key={line}
                        className="flex justify-between gap-4 py-1.5 last:mt-1 last:border-t last:border-[#ddd6ca] last:pt-2.5 last:font-semibold last:text-[#152b43]"
                      >
                        <dt>{t(`questions.${key}.l${line}`)}</dt>
                        <dd className="tabular-nums">{t(`questions.${key}.v${line}`)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-device" className={`${container} py-16 lg:py-24`}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
          <h2 id="about-device" className={h2}>
            {t("device.title")}
          </h2>
          <div className="max-w-2xl space-y-4 text-base leading-7 sm:text-lg sm:leading-8">
            <p>{t("device.p1")}</p>
            <p>{t("device.p2")}</p>
            <p className="border-l-2 border-[#e88022] pl-4 text-base leading-7">
              <strong className="font-semibold text-[#152b43]">{t("device.noteTitle")}</strong>{" "}
              {t("device.note")}
            </p>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-14 lg:grid-cols-4 lg:grid-rows-2">
          <div className="relative col-span-2 aspect-video overflow-hidden rounded-lg bg-slate-200 lg:col-span-3 lg:row-span-2">
            <Image
              src="/about/work-poster.webp"
              alt={t("device.filmAlt")}
              fill
              sizes="(max-width: 1023px) 94vw, 900px"
              className="object-cover"
            />
            <AmbientVideo
              src="/about/work.mp4"
              labels={videoLabels}
              buttonClassName="right-2 bottom-2 bg-black/40 hover:bg-black/60"
            />
          </div>
          {(["electricity", "water"] as const).map((meter) => (
            <div
              key={meter}
              className="relative aspect-square overflow-hidden rounded-lg bg-slate-200 lg:aspect-auto"
            >
              <Image
                src={`/about/${meter}-meter.webp`}
                alt={t(meter === "water" ? "device.waterAlt" : "device.powerAlt")}
                fill
                sizes="(max-width: 1023px) 47vw, 300px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-model" className="border-t border-[#e8e2d8] bg-white">
        <div className={`${container} py-16 lg:py-24`}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <h2 id="about-model" className={h2}>
              {t("model.title")}
            </h2>
            <p className="max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">
              {t("model.intro")}
            </p>
          </div>
          <div className="mt-10 lg:mt-14">
            <MeterModels />
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-500">{t("model.note")}</p>
        </div>
      </section>

      <section
        aria-labelledby="about-never"
        className="border-y border-[#e8e2d8] bg-[#f5f1e9]"
      >
        <div className={`${container} py-16 lg:py-20`}>
          <h2 id="about-never" className={h2}>
            {t("never.title")}
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3 lg:mt-10 lg:gap-12">
            {NEVER.map((key) => (
              <div key={key} className="border-t-2 border-[#e88022] pt-4">
                <h3 className="text-lg font-semibold text-[#152b43]">{t(`never.${key}.t`)}</h3>
                <p className="mt-2 text-base leading-7">{t(`never.${key}.b`)}</p>
              </div>
            ))}
          </div>
          <Link
            href="/pricing"
            className={`group mt-8 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-[#123b70] underline decoration-[#b9c8da] underline-offset-4 hover:decoration-[#123b70] ${focusRing}`}
          >
            {t("never.pricing")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="about-team"
        className={`${container} grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-24`}
      >
        <div>
          <h2 id="about-team" className={h2}>
            {t("team.title")}
          </h2>
          <div className="mt-5 max-w-xl space-y-4 text-base leading-7 sm:text-lg sm:leading-8">
            <p>
              {t("team.p1")}
              {company && ` ${t("team.operator", { company })}`}
            </p>
            <p>{t("team.p2")}</p>
          </div>
          {(phone || email) && (
            <ul className="mt-5 space-y-1 text-base font-medium text-[#152b43]">
              {phone && (
                <li>
                  <a
                    href={`tel:${phone}`}
                    className={`inline-flex min-h-11 items-center gap-3 rounded-sm hover:underline ${focusRing}`}
                  >
                    <Phone className="size-4 text-[#a75211]" aria-hidden="true" />
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className={`inline-flex min-h-11 items-center gap-3 rounded-sm break-all hover:underline ${focusRing}`}
                  >
                    <Mail className="size-4 shrink-0 text-[#a75211]" aria-hidden="true" />
                    {email}
                  </a>
                </li>
              )}
            </ul>
          )}
          <Link
            href="/contact"
            className={`mt-5 inline-flex min-h-12 items-center rounded-md bg-[#123b70] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0d2f5b] ${focusRing}`}
          >
            {t("team.contact")}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {(["meeting", "duo"] as const).map((photo) => (
            <div
              key={photo}
              className="relative aspect-[4/5] overflow-hidden rounded-lg bg-slate-200"
            >
              <Image
                src={`/about/team-${photo}.webp`}
                alt={t(photo === "duo" ? "team.duoAlt" : "team.meetingAlt")}
                fill
                sizes="(max-width: 1023px) 47vw, 350px"
                className={photo === "duo" ? "object-cover object-[42%_50%]" : "object-cover"}
              />
            </div>
          ))}
        </div>
      </section>

      <PublicSiteFooter />
    </main>
  );
}
