import type { Metadata } from "next";
import PrivacyContent from "./PrivacyContent";

const SITE_URL = "https://heyroom-dev.meucorp.com";
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;

export const metadata: Metadata = {
  title: "Chính sách quyền riêng tư",
  description:
    "Đọc Chính sách quyền riêng tư của HeyRoom để hiểu cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân của bạn.",
  openGraph: {
    title: "Chính sách quyền riêng tư | HeyRoom",
    description:
      "Đọc Chính sách quyền riêng tư của HeyRoom để hiểu cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân.",
    type: "article",
    url: `${SITE_URL}/privacy-policy`,
    images: [
      {
        url: SEO_IMAGE,
        width: 1200,
        height: 630,
        alt: "Chính sách quyền riêng tư | HeyRoom",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chính sách quyền riêng tư | HeyRoom",
    description:
      "Đọc Chính sách quyền riêng tư của HeyRoom để hiểu cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân.",
    images: [SEO_IMAGE],
  },
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
