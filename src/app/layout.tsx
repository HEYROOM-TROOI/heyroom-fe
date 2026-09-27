import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@/lib/styles/globals.css";
import { Providers } from "@/providers";

const SITE_URL = "https://heyroom-dev.meucorp.com";
const SEO_IMAGE = `${SITE_URL}/ThumnailSeo.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HeyRoom — Tìm trọ và quản lý nhà cho thuê",
    template: "%s | HeyRoom",
  },
  description:
    "Khám phá không gian thuê và kết nối với chủ trọ. HeyRoom hỗ trợ chủ nhà quản lý khu trọ, phòng và người thuê trên cùng một nền tảng.",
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
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "Heyroom",
    title: "HeyRoom — Tìm trọ và quản lý nhà cho thuê",
    description:
      "Khám phá không gian thuê và kết nối với chủ trọ. HeyRoom hỗ trợ chủ nhà quản lý khu trọ, phòng và người thuê trên cùng một nền tảng.",
    images: [
      {
        url: SEO_IMAGE,
        width: 1200,
        height: 630,
        alt: "HeyRoom - Tìm trọ và quản lý nhà cho thuê",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HeyRoom — Tìm trọ và quản lý nhà cho thuê",
    description:
      "Heyroom - Nền tảng quản lý nhà cho thuê chuyên nghiệp. Quản lý phòng, khách thuê, hợp đồng, hóa đơn, sự cố và thông báo dễ dàng.",
    images: [SEO_IMAGE],
  },
  icons: {
    icon: [
      { url: "/favicon-for-app/favicon.ico" },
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

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
