import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, isAppLocale, type AppLocale } from "@/i18n/routing";
import { ToastLocaleSync } from "@/components/i18n/toast-locale-sync";
import siteUrl from "@/lib/configs/site-url";
import "@/lib/styles/globals.css";
import { Providers } from "@/providers";

const SITE_URL = siteUrl;
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;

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

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("meta.titleDefault"),
      template: "%s | HeyRoom",
    },
    description: t("meta.description"),
    keywords: [
      "Heyroom",
      "quản lý nhà cho thuê",
      "quản lý phòng trọ",
      "property management",
      "quản lý khách thuê",
      "hợp đồng thuê",
      "hóa đơn",
      "quản lý tòa nhà",
    ],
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
      title: t("meta.titleDefault"),
      description: t("meta.description"),
      images: [
        {
          url: SEO_IMAGE,
          width: 1200,
          height: 630,
          alt: t("meta.titleDefault"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("meta.titleDefault"),
      description: t("meta.twitterDescription"),
      images: [SEO_IMAGE],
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
    robots: {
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

  return (
    <html lang={locale} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">
        <NextIntlClientProvider>
          <ToastLocaleSync />
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
