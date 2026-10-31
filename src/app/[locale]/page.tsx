"use client";

import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  FileSignature,
  Home,
  KeyRound,
  LayoutDashboard,
  MessageCircle,
  ReceiptText,
  Search,
  ShieldCheck,
  UserRoundCheck,
  Wrench,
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

  const modules = [
    {
      icon: Search,
      title: t("moduleGuestTitle"),
      state: t("moduleGuestState"),
    },
    {
      icon: Building2,
      title: t("moduleOwnerTitle"),
      state: t("moduleOwnerState"),
    },
    {
      icon: UserRoundCheck,
      title: t("moduleTenantTitle"),
      state: t("moduleTenantState"),
    },
    {
      icon: LayoutDashboard,
      title: t("moduleAdminTitle"),
      state: t("moduleAdminState"),
    },
  ];

  const features = [
    {
      icon: Building2,
      title: t("featureOverviewTitle"),
      description: t("featureOverviewDescription"),
    },
    {
      icon: CreditCard,
      title: t("featureBillingTitle"),
      description: t("featureBillingDescription"),
    },
    {
      icon: Wrench,
      title: t("featureIncidentTitle"),
      description: t("featureIncidentDescription"),
    },
  ];

  const roleGrid = [t("roleGuest"), t("roleOwner"), t("roleTenant"), t("roleTechnician")];

  const blogTeasers = [
    {
      title: t("blogChecklistTitle"),
      text: t("blogChecklistText"),
      icon: Home,
      id: "checklist-xem-phong",
    },
    {
      title: t("blogFeesTitle"),
      text: t("blogFeesText"),
      icon: ReceiptText,
      id: "chi-phi-thue",
    },
    {
      title: t("blogMeetingTitle"),
      text: t("blogMeetingText"),
      icon: MessageCircle,
      id: "buoi-gap",
    },
  ];

  const ownerHighlights = [t("ownerHighlight1"), t("ownerHighlight2"), t("ownerHighlight3")];

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-white text-slate-900">
      <PublicSiteHeader />

      <section
        aria-labelledby="home-hero-heading"
        className="relative isolate overflow-hidden border-b border-slate-100 bg-white"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_13%_78%,rgba(244,114,182,0.12),transparent_32%),radial-gradient(ellipse_at_59%_100%,rgba(45,212,191,0.13),transparent_38%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-[1300px] gap-x-12 px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20 lg:grid-cols-[0.96fr_1.04fr] lg:px-0 lg:pt-[46px] lg:pb-24">
          <div className="relative z-10 flex flex-col lg:pt-12">
            <h1
              id="home-hero-heading"
              className="max-w-[620px] text-5xl leading-[1.08] font-semibold tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-[3.25rem] lg:leading-[1.1] lg:tracking-[-0.055em] xl:text-[4.25rem] xl:tracking-[-0.06em]"
            >
              <span className="block">{t("heroLine1")}</span>
              <span className="block">{t("heroLine2")}</span>
            </h1>
            <p className="mt-11 max-w-[620px] text-base leading-7 text-slate-600 sm:text-lg">
              {t("heroSubtitle")}
            </p>
            <div className="mt-10">
              <Link
                href="/find-room"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123b70] px-6 py-2 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(18,59,112,0.45)] transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                {t("heroCta")} <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="relative mt-8 h-[300px] sm:h-[440px] lg:mt-0 lg:h-[440px] xl:h-[636px] xl:max-w-[620px]">
            <div className="grid h-full grid-cols-[0.95fr_1.05fr] grid-rows-2 gap-3 sm:gap-5 xl:block">
              <div className="relative min-h-0 overflow-hidden rounded-2xl bg-slate-100 sm:rounded-[1.5rem] xl:absolute xl:top-0 xl:left-0 xl:h-[222px] xl:w-[48%]">
                <Image
                  src="/landing/property-apartment.jpg"
                  alt={t("imageApartmentAlt")}
                  fill
                  sizes="(min-width: 1024px) 24vw, 48vw"
                  className="object-cover"
                />
              </div>
              <div className="relative row-span-2 min-h-0 overflow-hidden rounded-2xl bg-slate-100 sm:rounded-[1.5rem] xl:absolute xl:top-[134px] xl:right-0 xl:h-[502px] xl:w-[48.4%]">
                <Image
                  src="/landing/community.jpg"
                  alt={t("imageCommunityAlt")}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30vw, 52vw"
                  className="object-cover"
                />
              </div>
              <div className="relative min-h-0 overflow-hidden rounded-2xl bg-slate-100 sm:rounded-[1.5rem] xl:absolute xl:top-[247px] xl:left-0 xl:h-[276px] xl:w-[48%]">
                <Image
                  src="/landing/property-house.jpg"
                  alt={t("imageHouseAlt")}
                  fill
                  sizes="(min-width: 1024px) 24vw, 48vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <HomeSearchForm />
        </div>
      </section>

      <section id="gioi-thieu" className="bg-[#ede7dc]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10 lg:py-28">
          <div>
            <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              {t("aboutTitle")}
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-600">
              {t("aboutDescription")}
            </p>
            <Link
              href="/find-room"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              {t("heroCta")} <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid gap-px overflow-hidden border border-[#d8cfc0] bg-[#d8cfc0] sm:grid-cols-2">
            {modules.map(({ icon: Icon, title, state }) => (
              <article key={title} className="bg-[#f8f5ef] p-7">
                <Icon className="size-6 text-[#e88022]" />
                <h3 className="mt-12 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm text-slate-600">{state}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-28">
          <div className="relative min-h-96 overflow-hidden">
            <Image
              src="/landing/community.jpg"
              alt={t("imageCommunityAlt")}
              fill
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center">
            <LayoutDashboard className="size-6 text-[#e88022]" />
            <h2 className="mt-8 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              {t("rolesTitle")}
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-600">
              {t("rolesDescription")}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
              {roleGrid.map((role) => (
                <p key={role} className="border-t border-slate-300 pt-3 font-semibold">
                  {role}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="dich-vu" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <h2 className="max-w-md text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
            {t("servicesTitle")}
          </h2>
          <p className="max-w-xl text-base leading-7 text-slate-600">
            {t("servicesDescription")}
          </p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden border border-[#e8e2d8] bg-[#e8e2d8] md:grid-cols-3">
          {features.map(({ icon: FeatureIcon, title, description }) => {
            return (
              <article key={title} className="bg-[#fbfaf7] p-7 sm:p-8">
                <FeatureIcon className="size-6 text-[#e88022]" strokeWidth={1.7} />
                <h3 className="mt-10 text-xl font-semibold tracking-[-0.02em]">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="danh-muc" className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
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

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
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

      <section id="cam-nang" className="border-y border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                {t("blogSectionTitle")}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                {t("blogSectionDescription")}
              </p>
            </div>
            <Link
              href="/blog"
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              {t("viewGuides")} <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {blogTeasers.map(({ title, text, icon: Icon, id }) => (
              <Link
                key={id}
                href={`/blog#${id}`}
                className="group border-t border-slate-400 pt-5"
              >
                <Icon className="size-5 text-[#b85e15]" />
                <h3 className="mt-5 text-lg font-semibold text-slate-950 group-hover:text-[#123b70]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70]">
                  {t("readGuide")} <ArrowRight className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="phong-trong" className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                {t("showcaseTitle")}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                {t("showcaseDescription")}
              </p>
            </div>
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

      <section
        id="chu-tro"
        className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-28"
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
