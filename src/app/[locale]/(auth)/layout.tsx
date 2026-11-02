import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { isAppLocale } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import siteUrl from "@/lib/configs/site-url";

const SITE_URL = siteUrl;
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;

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
    icons: {
      icon: [
        {
          url: "/favicon-for-public/web-app-manifest-192x192.png",
          type: "image/png",
          sizes: "192x192",
        },
        {
          url: "/favicon-for-public/web-app-manifest-512x512.png",
          type: "image/png",
          sizes: "512x512",
        },
      ],
      apple: [{ url: "/favicon-for-public/web-app-manifest-192x192.png" }],
    },
    manifest: "/favicon-for-app/manifest.json",
  };
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // Auth pages have no public header, so the locale switcher lives here to
  // keep the language reachable on login/register (FE-I18N-01 §5.4).
  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-50">
        <LanguageSwitcher variant="light" />
      </div>
      {children}
    </div>
  );
}
