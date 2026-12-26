import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { isAppLocale } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import siteUrl from "@/lib/configs/site-url";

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

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // Auth pages have no public header, so the locale switcher lives here to
  // keep the language reachable on login/register (FE-I18N-01 §5.4).
  return (
    <div className="relative">
      <div className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-4 z-50">
        <LanguageSwitcher variant="light" />
      </div>
      {children}
    </div>
  );
}
