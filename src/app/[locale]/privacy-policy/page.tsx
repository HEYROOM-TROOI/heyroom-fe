import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PrivacyContent from "./PrivacyContent";
import siteUrl from "@/lib/configs/site-url";

const SITE_URL = siteUrl;
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.privacy");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    openGraph: {
      title: t("metaTitleWithBrand"),
      description: t("metaDescriptionShort"),
      type: "article",
      url: `${SITE_URL}/privacy-policy`,
      images: [
        {
          url: SEO_IMAGE,
          width: 1200,
          height: 630,
          alt: t("metaTitleWithBrand"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("metaTitleWithBrand"),
      description: t("metaDescriptionShort"),
      images: [SEO_IMAGE],
    },
    alternates: {
      canonical: "/privacy-policy",
    },
  };
}

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
