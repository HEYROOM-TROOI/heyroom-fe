import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";
import { DEFAULT_LOCALE, isAppLocale } from "@/i18n/routing";

/**
 * One manifest per language, so the installed app opens in the language it was installed from. Both share `id`,
 * which makes them the same app to the browser.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const requested = (await params).locale;
  const locale = isAppLocale(requested) ? requested : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "pwa.manifest" });

  const png = (name: string, size: number, purpose: "any" | "maskable") => ({
    src: `/pwa/${name}-${size}.png`,
    sizes: `${size}x${size}`,
    type: "image/png",
    purpose,
  });
  const manifest: MetadataRoute.Manifest = {
    id: "/",
    name: t("name"),
    short_name: "HeyRoom",
    description: t("description"),
    lang: locale,
    start_url: `/${locale}/open`,
    scope: "/",
    display: "standalone",
    // Same colour as the icon and the /open page, so the launch screen is one picture.
    background_color: "#123b70",
    theme_color: "#ffffff",
    categories: ["house", "business", "lifestyle"],
    icons: [
      png("icon", 192, "any"),
      png("icon", 512, "any"),
      png("maskable", 192, "maskable"),
      png("maskable", 512, "maskable"),
    ],
    screenshots: (["home", "search", "listing"] as const).map((name) => ({
      src: `/pwa/screenshot-${name}.jpg`,
      sizes: "1080x2160",
      type: "image/jpeg",
      form_factor: "narrow",
      label: t(`screenshots.${name}`),
    })),
    shortcuts: [
      { name: t("shortcuts.search"), url: `/${locale}/find-room` },
      { name: t("shortcuts.messages"), url: `/${locale}/account/messages` },
    ],
  };
  return Response.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
