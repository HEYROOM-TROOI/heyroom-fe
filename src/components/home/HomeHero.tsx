import Image from "next/image";
import { useTranslations } from "next-intl";
import { HomeSearchForm } from "@/components/public-site/HomeSearchForm";
import { Link } from "@/i18n/navigation";
import baseConfig from "@/lib/configs/base";
import { cn } from "@/lib/utils";
import type { SeoFooterSettingsHomeStatsItem } from "@/api/models/seoFooterSettingsHomeStatsItem";
import type { CityCount } from "@/lib/home/facets";
import { StatsStrip } from "./StatsStrip";

// Anchored near the top so the tower's tip clears the header on every width.
const DEFAULT_PHOTO = {
  src: "/landing/hero-landmark.webp",
  position: "object-[61%_center] lg:object-[center_8%]",
};

export function HomeHero({
  imageUrl,
  stats,
  cities,
}: {
  imageUrl?: string | null;
  stats: SeoFooterSettingsHomeStatsItem[];
  cities: CityCount[];
}) {
  const t = useTranslations("public.landing");
  return (
    // z-20: the pinned search lives inside this stacking context and must stay above later sections.
    <section
      aria-labelledby="home-hero-heading"
      className="relative isolate z-20 bg-[#0b2545] text-white"
    >
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <Image
          src={imageUrl ? `${baseConfig.backendDomain}${imageUrl}` : DEFAULT_PHOTO.src}
          alt={imageUrl ? "" : t("heroImageAlt")}
          fill
          priority
          // Admin uploads redirect to signed storage URLs, which the image optimizer cannot follow.
          unoptimized={!!imageUrl}
          sizes="100vw"
          className={cn("object-cover", imageUrl ? "object-center" : DEFAULT_PHOTO.position)}
        />
        <div className="absolute inset-0 bg-[#081e3a]/60 lg:bg-transparent lg:bg-[linear-gradient(90deg,rgba(8,30,58,0.86)_0%,rgba(8,30,58,0.62)_32%,rgba(8,30,58,0.08)_62%,rgba(8,30,58,0)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#081e3a]/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#081e3a]/80 to-transparent" />
      </div>

      {/* Desktop: exactly one screen tall (header included), so the figures below show on arrival. */}
      <div className="mx-auto flex min-h-[640px] max-w-7xl flex-col px-5 pt-32 pb-8 sm:px-8 lg:h-svh lg:min-h-[600px] lg:px-10 lg:pt-24 lg:pb-[clamp(1.25rem,3.5svh,2rem)]">
        {/* Desktop: the message and search sit centred in the space above the figures. */}
        <div className="lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:pb-[clamp(1.5rem,5svh,3.5rem)]">
          <p className="text-sm font-semibold text-white/90">{t("heroEyebrow")}</p>
          <h1
            id="home-hero-heading"
            className="mt-4 max-w-2xl text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-5xl lg:mt-[clamp(0.5rem,1.6svh,1rem)] lg:text-[clamp(2.75rem,7svh,4.5rem)]"
          >
            <span className="block">{t("heroLine1")}</span>
            <span className="block">{t("heroLine2")}</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/90 sm:text-lg lg:mt-[clamp(0.75rem,2.2svh,1.25rem)]">
            {t("heroSubtitle")}
          </p>

          <div className="mt-9 max-w-[1020px] lg:mt-[clamp(1.25rem,4svh,2.25rem)]">
            <HomeSearchForm />
            {cities.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="mr-1 font-medium text-white/85">{t("heroPopular")}</span>
                {cities.slice(0, 5).map(({ city }) => (
                  <Link
                    key={city}
                    href={`/find-room?city=${encodeURIComponent(city)}`}
                    className="rounded-full border border-white/35 bg-[#081e3a]/35 px-3.5 py-1.5 font-medium text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {city}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto max-sm:mt-12 sm:pt-14 lg:pt-0">
          <StatsStrip stats={stats} />
        </div>
      </div>
    </section>
  );
}
