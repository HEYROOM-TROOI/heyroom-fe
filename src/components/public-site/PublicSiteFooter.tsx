"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function PublicSiteFooter() {
  const t = useTranslations("public.footer");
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
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">{t("tagline")}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{t("exploreTitle")}</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
            <Link className="hover:text-[#b85e15]" href="/find-room">
              {t("findRoom")}
            </Link>
            <Link className="hover:text-[#b85e15]" href="/blog">
              {t("guides")}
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
          <h2 className="text-sm font-semibold text-slate-900">{t("accountTitle")}</h2>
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
        {t("copyright")}
      </div>
    </footer>
  );
}
