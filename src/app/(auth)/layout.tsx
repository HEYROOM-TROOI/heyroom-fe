import type { Metadata } from "next";

const SITE_URL = "https://heyroom-dev.meucorp.com";
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;

export const metadata: Metadata = {
  title: {
    default: "Heyroom",
    template: "%s | Heyroom",
  },
  description:
    "Heyroom - Nền tảng quản lý nhà cho thuê chuyên nghiệp. Đăng nhập để quản lý phòng, khách thuê, hợp đồng, hóa đơn và nhiều hơn nữa.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "Heyroom",
    title: "Heyroom - Nền tảng quản lý nhà cho thuê",
    description:
      "Heyroom - Nền tảng quản lý nhà cho thuê chuyên nghiệp. Đăng nhập để quản lý phòng, khách thuê, hợp đồng, hóa đơn và nhiều hơn nữa.",
    images: [
      {
        url: SEO_IMAGE,
        width: 1200,
        height: 630,
        alt: "Heyroom - Nền tảng quản lý nhà cho thuê",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Heyroom - Nền tảng quản lý nhà cho thuê",
    description:
      "Heyroom - Nền tảng quản lý nhà cho thuê chuyên nghiệp. Đăng nhập để quản lý phòng, khách thuê, hợp đồng, hóa đơn và nhiều hơn nữa.",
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

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
