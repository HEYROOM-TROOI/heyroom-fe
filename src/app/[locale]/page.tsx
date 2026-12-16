import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CategoryMosaic } from "@/components/home/CategoryMosaic";
import { HomeHero } from "@/components/home/HomeHero";
import { JourneySection } from "@/components/home/JourneySection";
import { ListingsByType } from "@/components/home/ListingsByType";
import { PromotionsSection } from "@/components/home/PromotionsSection";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link } from "@/i18n/navigation";
import { citiesOf } from "@/lib/home/facets";
import { getHomeData } from "@/lib/home/server";
import { getPublicSiteSettings } from "@/lib/site-settings/server";

export default async function RootPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, { promotions, facets }, settings] = await Promise.all([
    getTranslations({ locale, namespace: "public.landing" }),
    getHomeData(),
    getPublicSiteSettings(),
  ]);
  const home = settings?.value.home;
  const ownerHighlights = [t("ownerHighlight1"), t("ownerHighlight2"), t("ownerHighlight3")];

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-white text-slate-900">
      <PublicSiteHeader overlay />
      <HomeHero
        imageUrl={settings?.hero_image_url}
        image2Url={settings?.hero_image_2_url}
        // A backend from before this setting sends no stats.
        stats={(home?.show_stats && home.stats) || []}
        cities={citiesOf(facets)}
      />
      <PromotionsSection {...promotions} />
      <ListingsByType facets={facets} />
      <CategoryMosaic facets={facets} />
      <JourneySection />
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
