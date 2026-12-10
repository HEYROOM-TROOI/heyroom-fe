"use client";

import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Check,
  FileSignature,
  Home,
  KeyRound,
  ReceiptText,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { FeaturedPublicListings } from "@/components/public-site/FeaturedPublicListings";
import { HomeSearchForm } from "@/components/public-site/HomeSearchForm";

export default function RootPage() {
  const t = useTranslations("public.landing");

  const categories = [
    {
      icon: Building2,
      title: t("categoryApartmentTitle"),
      description: t("categoryApartmentDescription"),
      image: "/landing/property-apartment.jpg",
      kind: "studio",
    },
    {
      icon: Home,
      title: t("categoryHouseTitle"),
      description: t("categoryHouseDescription"),
      image: "/landing/property-house.jpg",
      kind: "room",
    },
    {
      icon: KeyRound,
      title: t("categoryVillaTitle"),
      description: t("categoryVillaDescription"),
      image: "/landing/property-villa.jpg",
      kind: "house",
    },
  ];

  const workflows = [
    {
      icon: Search,
      title: t("workflowSpaceTitle"),
      text: t("workflowSpaceText"),
    },
    {
      icon: FileSignature,
      title: t("workflowConnectTitle"),
      text: t("workflowConnectText"),
    },
    {
      icon: ReceiptText,
      title: t("workflowOperateTitle"),
      text: t("workflowOperateText"),
    },
  ];

  const heroStats = [
    { value: t("heroStat1Value"), label: t("heroStat1Label") },
    { value: t("heroStat2Value"), label: t("heroStat2Label") },
    { value: t("heroStat3Value"), label: t("heroStat3Label") },
    { value: t("heroStat4Value"), label: t("heroStat4Label") },
  ];

  const bold = {
    b: (chunks: React.ReactNode) => (
      <strong className="font-semibold text-slate-900">{chunks}</strong>
    ),
  };

  const audiences = [
    {
      key: "seeker",
      image: "/landing/audience-seeker-v2.webp",
      imageAlt: t("seekerImageAlt"),
      label: t("seekerLabel"),
      title: t("seekerTitle"),
      description: t.rich("seekerDescription", bold),
      cta: t("seekerCta"),
      href: "/find-room",
      chipClass: "bg-[#e8f1fb] text-[#123b70]",
      ctaClass: "bg-[#123b70] hover:bg-[#0d2f5b] focus-visible:outline-[#123b70]",
    },
    {
      key: "owner",
      image: "/landing/audience-owner-v2.webp",
      imageAlt: t("ownerImageAlt"),
      label: t("ownerLabel"),
      title: t("ownerCardTitle"),
      description: t.rich("ownerCardDescription", bold),
      cta: t("ownerCta"),
      href: "/owner-application",
      chipClass: "bg-[#fdf0e1] text-[#b85e15]",
      ctaClass: "bg-[#e88022] hover:bg-[#cf6f17] focus-visible:outline-[#e88022]",
    },
  ];

  const ownerHighlights = [t("ownerHighlight1"), t("ownerHighlight2"), t("ownerHighlight3")];

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-white text-slate-900">
      <PublicSiteHeader overlay />

      <section
        aria-labelledby="home-hero-heading"
        className="relative isolate overflow-hidden bg-[#0b2545] text-white"
      >
        <Image
          src="/landing/hero-keys.jpg"
          alt={t("heroImageAlt")}
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[70%_center] md:origin-left md:scale-125"
        />
        <div
          className="absolute inset-0 bg-[#081e3a]/80 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(8,30,58,0.94)_0%,rgba(8,30,58,0.82)_38%,rgba(8,30,58,0.25)_72%,rgba(8,30,58,0.1)_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#081e3a]/70 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#081e3a]/80 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex min-h-[640px] max-w-7xl flex-col px-5 pt-32 pb-10 sm:px-8 lg:min-h-[780px] lg:px-10 lg:pt-40">
          <div>
            <p className="text-sm font-semibold text-white/90">{t("heroEyebrow")}</p>
            <h1
              id="home-hero-heading"
              className="mt-4 max-w-xl text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl"
            >
              <span className="block">{t("heroLine1")}</span>
              <span className="block">{t("heroLine2")}</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/85 sm:text-lg">
              {t("heroSubtitle")}
            </p>
            <div className="mt-8 max-w-[880px]">
              <p className="mb-3 text-sm font-semibold text-white">{t("heroSearchLabel")}</p>
              <HomeSearchForm variant="hero" />
            </div>
          </div>

          <div className="mt-auto pt-14">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/15 pt-8 text-center sm:grid-cols-4">
              {heroStats.map((stat) => (
                <li key={stat.label}>
                  <p className="text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm text-white/80">{stat.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        id="dich-vu"
        aria-labelledby="home-services-heading"
        className="scroll-mt-20 border-y border-[#e1e9f3] bg-[#f5f8fc]"
      >
        <span id="gioi-thieu" className="relative -top-20 block h-0" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium text-slate-500">{t("audienceEyebrow")}</p>
            <h2
              id="home-services-heading"
              className="mx-auto mt-3 max-w-xl text-4xl leading-[1.15] font-semibold tracking-[-0.035em] text-balance text-[#123b70] sm:text-5xl"
            >
              {t("audienceTitle")}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
            {audiences.map(
              ({
                key,
                image,
                imageAlt,
                label,
                title,
                description,
                cta,
                href,
                chipClass,
                ctaClass,
              }) => (
                <article
                  key={key}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_28px_50px_-32px_rgba(18,59,112,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#e8f1fb]">
                    <Image
                      src={image}
                      alt={imageAlt}
                      fill
                      sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col items-start p-7 sm:p-9">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${chipClass}`}
                    >
                      {label}
                    </span>
                    <h3 className="mt-4 text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance text-slate-950 sm:text-[1.75rem]">
                      {title}
                    </h3>
                    <p className="mt-3 max-w-md text-base leading-7 text-slate-600">
                      {description}
                    </p>
                    <div className="mt-auto pt-8">
                      <Link
                        href={href}
                        className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 ${ctaClass}`}
                      >
                        {cta} <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section id="phong-trong" className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              {t("showcaseTitle")}
            </h2>
            <Link
              href="/find-room"
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              {t("openFindRoom")} <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>
          <FeaturedPublicListings />
        </div>
      </section>

      <section id="danh-muc" className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                {t("categoriesTitle")}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                {t("categoriesDescription")}
              </p>
            </div>
            <Link
              href="/find-room"
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              {t("viewCatalog")} <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {categories.map(({ icon: Icon, title, description, image, kind }) => (
              <Link
                key={kind}
                href={`/find-room?kind=${kind}`}
                className="group relative min-h-80 overflow-hidden bg-slate-900"
              >
                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.03)_30%,rgba(15,23,42,0.82)_100%)]" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <Icon className="size-5 text-[#f6a12d]" />
                  <h3 className="mt-10 text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75">{description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white">
                    {t("viewSample")} <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
            {t("journeyTitle")}
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">{t("journeyDescription")}</p>
        </div>
        <ol className="mt-14 grid gap-8 md:grid-cols-3">
          {workflows.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative border-t border-slate-300 pt-6">
              <span className="text-sm font-semibold text-[#b85e15]">0{index + 1}</span>
              <Icon className="mt-8 size-6 text-[#123b70]" />
              <h3 className="mt-6 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="chu-tro"
        className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-16"
      >
        <div className="relative min-h-96 overflow-hidden bg-[#123b70] p-8 text-white sm:p-12">
          <div className="absolute inset-0 bg-[url('/thumnail.png')] bg-cover bg-center opacity-20 mix-blend-luminosity" />
          <div className="relative">
            <ShieldCheck className="size-7 text-[#f6a12d]" />
            <h2 className="mt-16 max-w-sm text-3xl leading-tight font-semibold tracking-[-0.035em]">
              {t("trustTitle")}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-blue-100">
              {t("trustDescription")}
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#b85e15]">{t("ownerEyebrow")}</p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
            {t("ownerSectionTitle")}
          </h2>
          <ul className="mt-8 space-y-4 text-sm text-slate-600">
            {ownerHighlights.map((item) => (
              <li key={item} className="flex gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-[#e88022]" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/register"
            className="mt-9 inline-flex w-fit items-center gap-2 border-b border-[#e88022] pb-2 text-sm font-semibold hover:text-[#b85e15]"
          >
            {t("createAccount")} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
      <PublicSiteFooter />
    </main>
  );
}
