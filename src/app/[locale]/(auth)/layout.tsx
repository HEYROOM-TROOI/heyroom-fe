import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { isAppLocale } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { Link } from "@/i18n/navigation";
import siteUrl from "@/lib/configs/site-url";
import photo from "../../../../public/thumnail.png";

const SITE_URL = siteUrl;
const SEO_IMAGE = `${SITE_URL}/og-heyroom.jpg`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "auth.meta" });
  const description = t("description");
  const ogTitle = t("ogTitle");
  return {
    title: {
      default: "Heyroom",
      template: "%s | Heyroom",
    },
    description,
    openGraph: {
      type: "website",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      url: SITE_URL,
      siteName: "Heyroom",
      title: ogTitle,
      description,
      images: [
        {
          url: SEO_IMAGE,
          width: 1200,
          height: 630,
          alt: t("ogImageAlt"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [SEO_IMAGE],
    },
  };
}

/**
 * One frame for every page about the account itself: a white card on the HeyRoom photo, and just the card's
 * content on a phone. The pages only bring what goes inside.
 */
export default async function AuthLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({
    locale: isAppLocale(locale) ? locale : "vi",
    namespace: "auth.frame",
  });
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-white sm:bg-[#dfe7f1]">
      <div className="fixed inset-0 -z-10 hidden overflow-hidden sm:block">
        {/* Lazy: a phone never shows it, so it never downloads it. */}
        <Image
          src={photo}
          alt=""
          fill
          loading="lazy"
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
        {/* Only the strip behind the links is darkened; the photo itself stays bright. */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0b2747]/75 to-transparent" />
      </div>
      <header className="flex items-center justify-between px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-2 sm:px-8 sm:pt-5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-700 underline-offset-4 hover:underline sm:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> {t("backHome")}
        </Link>
        <div className="sm:hidden">
          <LanguageSwitcher variant="light" />
        </div>
        <div className="hidden sm:block">
          <LanguageSwitcher variant="dark" />
        </div>
      </header>
      <main className="flex flex-1 justify-center px-5 pt-4 pb-28 sm:items-center sm:py-8">
        <div className="w-full max-w-[28rem] sm:rounded-lg sm:bg-white sm:px-10 sm:py-9 sm:shadow-[0_24px_60px_-12px_rgba(11,39,71,0.45)]">
          <Link href="/" className="mb-7 block w-fit">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              priority
              className="h-auto w-28"
            />
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}
