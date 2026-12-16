"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSiteSettings } from "@/lib/site-settings/context";
import { pickLocalized, renderTemplate } from "@/lib/site-settings/render-template";

export function PublicSiteFooter() {
  const t = useTranslations("public.footer");
  const locale = useLocale();
  const settings = useSiteSettings();
  const footer = settings?.value.public_footer;
  const social = footer?.social;
  const socialLinks = [
    { key: "facebook" as const, url: social?.facebook_url, label: t("facebookLabel") },
    { key: "zalo" as const, url: social?.zalo_url, label: t("zaloLabel") },
  ].filter((link) => footer?.show_social && link.url);

  return (
    <footer className="border-t border-[#e8e2d8] bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" aria-label={t("homeAria")}>
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-32"
            />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
            {pickLocalized(footer?.about, locale) ?? t("tagline")}
          </p>
          {socialLinks.length > 0 && (
            <div className="mt-4 flex gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.key}
                  href={link.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="rounded-full border border-[#e8e2d8] px-3 py-1 text-xs font-medium text-slate-600 hover:text-[#b85e15]"
                >
                  {link.key === "facebook" ? "Facebook" : "Zalo"}
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {pickLocalized(footer?.column1_heading, locale) ?? t("exploreTitle")}
          </h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
            <Link className="hover:text-[#b85e15]" href="/find-room">
              {t("findRoom")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/blog">
              {t("guides")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/pricing">
              {t("pricing")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/about">
              {t("about")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/#dich-vu">
              {t("services")}
            </Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {pickLocalized(footer?.column2_heading, locale) ?? t("accountTitle")}
          </h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
            <Link className="hover:text-[#b85e15]" href="/register">
              {t("forLandlords")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/login">
              {t("login")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/privacy-policy">
              {t("privacy")}
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[#e8e2d8] px-5 py-4 text-center text-xs text-slate-500">
        {renderTemplate(pickLocalized(footer?.copyright, locale) ?? t("copyright"), {
          year: new Date().getFullYear(),
          site_name: "HeyRoom",
          company_name: settings?.company_name ?? "HeyRoom",
        })}
      </div>
    </footer>
  );
}
