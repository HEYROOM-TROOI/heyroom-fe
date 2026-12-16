import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { BannerSize, PublicBanner } from "@/lib/api/promotions";
import baseConfig from "@/lib/configs/base";
import { pickLocalized } from "@/lib/site-settings/render-template";
import { cn } from "@/lib/utils";

/**
 * Desktop widths on a 12-column grid. Heights follow the grid's own width (cqw), so every banner in a row
 * is equally tall and a picture made at the recommended size is never cropped, whatever the screen.
 */
export const BANNER_SIZES: Record<
  BannerSize,
  { span: string; height: string; pixels: string }
> = {
  FULL: { span: "lg:col-span-12", height: "lg:h-[28cqw]", pixels: "2400 × 672" },
  TWO_THIRDS: { span: "lg:col-span-8", height: "lg:h-[23.33cqw]", pixels: "1590 × 560" },
  HALF: { span: "lg:col-span-6", height: "lg:h-[23.33cqw]", pixels: "1184 × 560" },
  THIRD: { span: "lg:col-span-4", height: "lg:h-[23.33cqw]", pixels: "780 × 560" },
  QUARTER: { span: "lg:col-span-3", height: "lg:h-[23.33cqw]", pixels: "576 × 560" },
};
export const MOBILE_PIXELS = "960 × 600";

/** Uploaded pictures live on the backend, the bundled starter ones on this site. */
export const bannerSrc = (url: string) =>
  url.startsWith("/api/") ? `${baseConfig.backendDomain}${url}` : url;

export function BannerPicture({
  banner,
  alt,
}: {
  banner: Pick<PublicBanner, "image_url" | "mobile_image_url">;
  alt: string;
}) {
  return (
    <picture>
      {banner.mobile_image_url && (
        <source media="(max-width: 1023px)" srcSet={bannerSrc(banner.mobile_image_url)} />
      )}
      {}
      <img
        src={bannerSrc(banner.image_url)}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
    </picture>
  );
}

/** External promotions leave the site; internal paths keep the locale prefix. */
function BannerLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/** Phones and tablets swipe through the banners; desktop shows the layout the admin arranged. */
export function BannerGrid({
  banners,
  className,
}: {
  banners: PublicBanner[];
  className?: string;
}) {
  const t = useTranslations("public.promotions");
  const locale = useLocale();

  return (
    <div className={cn("@container", className)}>
      <ul
        aria-label={t("title")}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-12 lg:gap-4 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((banner) => (
          <li
            key={banner.id}
            className={cn(
              "shrink-0 snap-start max-lg:aspect-[16/10] max-lg:w-[88%] sm:max-lg:w-[26rem]",
              BANNER_SIZES[banner.size].span,
              BANNER_SIZES[banner.size].height,
            )}
          >
            <BannerLink
              href={banner.href}
              className="relative block size-full overflow-hidden rounded-2xl bg-slate-200 transition-shadow hover:shadow-[0_14px_30px_-14px_rgba(11,37,69,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
            >
              <BannerPicture
                banner={banner}
                alt={
                  pickLocalized({ vi: banner.title_vi, en: banner.title_en }, locale) ??
                  banner.title_vi
                }
              />
            </BannerLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
