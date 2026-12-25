import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, isAppLocale, type AppLocale } from "@/i18n/routing";
import { RumiGuide } from "@/components/guide/RumiGuide";
import { CookieNotice } from "@/components/public-site/CookieNotice";
import { ToastLocaleSync } from "@/components/i18n/toast-locale-sync";
import siteUrl from "@/lib/configs/site-url";
import baseConfig from "@/lib/configs/base";
import "@/lib/styles/globals.css";
import { Providers } from "@/providers";
import { getPublicSiteSettings } from "@/lib/site-settings/server";
import { SiteSettingsProvider } from "@/lib/site-settings/context";
import { pickLocalized } from "@/lib/site-settings/render-template";

const SITE_URL = siteUrl;
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;
const DEFAULT_KEYWORDS = [
  "Heyroom",
  "quản lý nhà cho thuê",
  "quản lý phòng trọ",
  "property management",
  "quản lý khách thuê",
  "hợp đồng thuê",
  "hóa đơn",
  "quản lý tòa nhà",
];

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "common" });
  const isDefault = locale === routing.defaultLocale;
  const settings = await getPublicSiteSettings();
  const meta = settings?.value.meta;
  const og = settings?.value.open_graph;

  const titleDefault = pickLocalized(meta?.title, locale) ?? t("meta.titleDefault");
  const ogDescription = pickLocalized(og?.description, locale);
  // No /api rewrite reaches the BE (next.config rewrites only dashboard role
  // aliases), so the OG file URL must point at the public BE origin.
  const ogImage = settings?.og_image_url
    ? `${baseConfig.backendDomain}${settings.og_image_url}`
    : SEO_IMAGE;
  const noindex = meta?.allow_indexing === false;
  const verification =
    meta?.google_verification || meta?.bing_verification
      ? {
          google: meta.google_verification ?? undefined,
          other: meta.bing_verification
            ? { "msvalidate.01": meta.bing_verification }
            : undefined,
        }
      : undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: titleDefault,
      template: meta?.title_template ?? "%s | HeyRoom",
    },
    description: pickLocalized(meta?.description, locale) ?? t("meta.description"),
    keywords: meta?.keywords
      ? locale === "en"
        ? meta.keywords.en
        : meta.keywords.vi
      : DEFAULT_KEYWORDS,
    ...(verification ? { verification } : {}),
    authors: [{ name: "Heyroom" }],
    creator: "Heyroom",
    publisher: "Heyroom",
    applicationName: "Heyroom",
    formatDetection: { telephone: true, address: false, email: true },
    alternates: {
      canonical: isDefault ? "/" : `/${locale}`,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, l === routing.defaultLocale ? "/" : `/${l}`]),
      ),
    },
    openGraph: {
      type: "website",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      url: SITE_URL,
      siteName: "Heyroom",
      title: pickLocalized(og?.title, locale) ?? titleDefault,
      description: ogDescription ?? t("meta.description"),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: pickLocalized(og?.title, locale) ?? titleDefault,
        },
      ],
    },
    twitter: {
      card: og?.twitter_card ?? "summary_large_image",
      title: pickLocalized(og?.title, locale) ?? titleDefault,
      description: ogDescription ?? t("meta.twitterDescription"),
      images: [ogImage],
    },
    icons: {
      icon: [
        { url: "/favicon-for-app/favicon.png", type: "image/png" },
        { url: "/favicon-for-app/icon1.png", type: "image/png" },
        { url: "/favicon-for-app/icon0.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/favicon-for-app/apple-icon.png" }],
    },
    manifest: "/favicon-for-app/manifest.json",
    robots: noindex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale as AppLocale);
  const settings = await getPublicSiteSettings();

  return (
    <html lang={locale} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">
        <NextIntlClientProvider>
          <ToastLocaleSync />
          <Providers>
            <SiteSettingsProvider value={settings}>{children}</SiteSettingsProvider>
            <RumiGuide />
            <CookieNotice />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
