import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  ArrowUpRight,
  BellRing,
  ClipboardSignature,
  DoorOpen,
  Gauge,
  Megaphone,
  MessagesSquare,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PricingPlans, type PricingPlan } from "@/components/public-site/PricingPlans";
import { CORE_FEATURES } from "@/lib/pricing";
import { Link } from "@/i18n/navigation";
import { isAppLocale, routing } from "@/i18n/routing";
import baseConfig from "@/lib/configs/base";
import siteUrl from "@/lib/configs/site-url";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";

const LANGUAGES = Object.fromEntries(
  routing.locales.map((locale) => [locale, `/${locale}/pricing`]),
);
const CORE_ICONS: Record<(typeof CORE_FEATURES)[number], typeof ReceiptText> = {
  rental: MessagesSquare,
  contract: ClipboardSignature,
  autoBilling: ReceiptText,
  vietqr: QrCode,
  meters: Gauge,
  checkout: DoorOpen,
  listing: Megaphone,
  notifications: BellRing,
};
const FAQ_KEYS = [
  "free",
  "payment",
  "expire",
  "upgrade",
  "rent",
  "limit",
  "receipt",
  "refund",
] as const;

/** Plans are edited by admins (Gói & doanh thu HeyRoom); the page refreshes within 5 minutes. */
// ponytail: 300s ISR staleness after an admin edit; upgrade path = on-demand revalidateTag from the admin save.
async function getPlans(): Promise<PricingPlan[]> {
  try {
    const res = await fetch(`${baseConfig.backendDomain}/api/v1/service-plans`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const body = (await res.json()) as { success: boolean; data?: PricingPlan[] };
    return body.success ? (body.data ?? []) : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "public.pricing" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: `/${locale}/pricing`, languages: LANGUAGES },
    openGraph: {
      type: "website",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      url: `${siteUrl}/${locale}/pricing`,
      siteName: "HeyRoom",
      title: t("metaTitle"),
      description: t("metaDescription"),
    },
    robots: indexingAllowed(await getPublicSiteSettings())
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "public.pricing" });
  const plans = await getPlans();
  const freeRooms = plans.find((plan) => plan.monthly_price === 0)?.room_limit ?? 5;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "HeyRoom",
    description: t("metaDescription"),
    brand: { "@type": "Brand", name: "HeyRoom" },
    offers: plans.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: plan.monthly_price,
      priceCurrency: "VND",
      url: `${siteUrl}/${locale}/pricing`,
    })),
  };

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="relative overflow-hidden border-b border-[#e8e2d8] bg-gradient-to-b from-[#f5f1e9] to-[#fbfaf7]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/2 size-[640px] -translate-x-1/2 rounded-full bg-[#f08a24]/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-5 pt-14 pb-16 sm:px-8 lg:px-10 lg:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-bold tracking-[0.18em] text-[#a75211] sm:text-sm">
              {t("eyebrow")}
            </p>
            <h1 className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.04em] text-[#152b43] sm:text-5xl lg:text-[3.4rem]">
              {t("title")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {t("intro", { rooms: freeRooms })}
            </p>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-600">
              {(["noCard", "noAutoRenew", "keepData"] as const).map((key) => (
                <li key={key} className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-600" aria-hidden />
                  {t(`trust.${key}`)}
                </li>
              ))}
            </ul>
          </div>
          {plans.length ? (
            <PricingPlans plans={plans} />
          ) : (
            <p className="mt-12 text-center text-sm text-slate-500">{t("unavailable")}</p>
          )}
        </div>
      </section>

      <section
        aria-labelledby="pricing-core"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="pricing-core"
            className="text-2xl font-semibold tracking-tight text-[#152b43] sm:text-3xl"
          >
            {t("coreTitle")}
          </h2>
          <p className="mt-3 text-slate-600">{t("coreSubtitle")}</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_FEATURES.map((key) => {
            const Icon = CORE_ICONS[key];
            return (
              <div key={key} className="rounded-2xl border border-[#e8e2d8] bg-white p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-[#e8f1fb] text-[#123b70]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold text-[#152b43]">{t(`core.${key}.title`)}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                  {t(`core.${key}.body`)}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-center sm:flex-row sm:text-left">
          <Wallet className="size-8 shrink-0 text-emerald-700" aria-hidden />
          <p className="text-sm leading-6 text-emerald-900">
            <strong>{t("rentDirectTitle")}</strong> {t("rentDirectBody")}
          </p>
        </div>
      </section>

      <section aria-labelledby="pricing-faq" className="border-t border-[#e8e2d8] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
          <div>
            <h2
              id="pricing-faq"
              className="text-2xl font-semibold tracking-tight text-[#152b43] sm:text-3xl"
            >
              {t("faqTitle")}
            </h2>
            <p className="mt-3 text-slate-600">{t("faqSubtitle")}</p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:underline"
            >
              {t("faqContact")} <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="divide-y divide-[#efe9df] rounded-2xl border border-[#e8e2d8]">
            {FAQ_KEYS.map((key) => (
              <details key={key} className="group px-5 py-4 open:bg-[#faf8f4]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-[#152b43] [&::-webkit-details-marker]:hidden">
                  {t(`faq.${key}.q`, { rooms: freeRooms })}
                  <span
                    aria-hidden
                    className="grid size-6 shrink-0 place-items-center rounded-full border border-[#d9d2c6] text-sm text-slate-500 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {t(`faq.${key}.a`, { rooms: freeRooms })}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#123b70] px-8 py-10 text-white sm:flex-row sm:items-center lg:px-12">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-2 max-w-xl text-white/75">{t("ctaBody", { rooms: freeRooms })}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/owner-application"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f08a24] px-6 text-sm font-semibold text-white hover:bg-[#d97714]"
            >
              {t("ctaPrimary")} <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white hover:bg-white/10"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </section>
      <PublicSiteFooter />
    </main>
  );
}
