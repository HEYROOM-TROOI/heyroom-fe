import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { isAppLocale } from "@/i18n/routing";
import { AuthPanelText } from "@/components/auth/AuthPanelText";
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
 * One frame for every page about the account itself: the HeyRoom photo in a rounded frame on the left and the
 * page's content on white on the right. Below 1024px there is only the content, with the logo above it.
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
    <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:p-5">
      {/* Stays in view while a long form scrolls. */}
      <aside className="sticky top-5 hidden h-[calc(100dvh-2.5rem)] min-h-[26rem] overflow-hidden rounded-xl bg-[#123b70] text-white lg:block">
        {/* Lazy: a phone never shows it, so it never downloads it. The photo is as wide as 1.8 times its height.
            It is mirrored: the towers and the lit path fill the right, and the calm water is where the words go. */}
        <Image
          src={photo}
          alt=""
          fill
          loading="lazy"
          placeholder="blur"
          sizes="180vh"
          className="-scale-x-100 object-cover object-[7%_center]"
        />
        <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#082345]/60 to-transparent" />
        <Link
          href="/"
          className="absolute top-10 left-11 z-10 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white"
        >
          <Image
            src="/branding/heyroom-logo-on-dark.png"
            alt="HeyRoom"
            width={640}
            height={223}
            loading="eager"
            className="h-auto w-40"
          />
        </Link>
        <AuthPanelText title={[t("titleFirst"), t("titleSecond")]} note={t("note")} />
      </aside>
      <div className="flex min-h-dvh flex-col lg:min-h-[calc(100dvh-2.5rem)]">
        <header className="flex items-center justify-between px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-2 sm:px-8 lg:pt-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> {t("backHome")}
          </Link>
          <LanguageSwitcher variant="light" />
        </header>
        {/* The two empty flexible ends keep the form in the middle; an AuthFootnote goes below the second one. */}
        <main className="mx-auto flex w-full max-w-[27.5rem] flex-1 flex-col px-5 pt-4 pb-28 sm:pb-10 lg:max-w-[28.5rem] lg:px-7 lg:pt-6 lg:pb-3 lg:before:flex-1 lg:after:order-1 lg:after:flex-1">
          <Link href="/" className="mb-7 block w-fit lg:hidden">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              loading="eager"
              className="h-auto w-28"
            />
          </Link>
          {children}
        </main>
      </div>
    </div>
  );
}
