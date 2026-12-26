import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const LOCALES = ["vi", "en"] as const;

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

function buildRewrites() {
  const aliasRules: { source: string; destination: string }[] = [];
  for (const locale of LOCALES) {
    for (const role of ["admin", "owner", "staff", "tenant"]) {
      aliasRules.push(
        { source: `/${locale}/${role}`, destination: `/${locale}/dashboard/${role}` },
        {
          source: `/${locale}/${role}/dashboard`,
          destination: `/${locale}/dashboard/${role}`,
        },
        { source: `/${locale}/${role}/:path*`, destination: `/${locale}/:path*` },
      );
    }
  }

  // Workspace dashboards: the canonical URL surface is /{role}/dashboard,
  // rewritten to the real page at /dashboard/{role}. Do not add a redirect
  // from /dashboard/{role} to /{role}/dashboard — paired with the rewrite it
  // loops and 404s the role dashboards (B-05 acceptance, 2026-10-27).
  // Locale-prefixed aliases (/vi/admin/...) mirror the same rules so the
  // alias surface keeps working under i18n (FE-I18N-01 §5.1).
  return {
    beforeFiles: [
      ...aliasRules,
      { source: "/admin", destination: "/dashboard/admin" },
      { source: "/admin/dashboard", destination: "/dashboard/admin" },
      { source: "/admin/:path*", destination: "/:path*" },
      { source: "/owner", destination: "/dashboard/owner" },
      { source: "/owner/dashboard", destination: "/dashboard/owner" },
      { source: "/owner/:path*", destination: "/:path*" },
      { source: "/staff", destination: "/dashboard/staff" },
      { source: "/staff/dashboard", destination: "/dashboard/staff" },
      { source: "/staff/:path*", destination: "/:path*" },
      { source: "/tenant", destination: "/dashboard/tenant" },
      { source: "/tenant/dashboard", destination: "/dashboard/tenant" },
      { source: "/tenant/:path*", destination: "/:path*" },
    ],
  };
}

const nextConfig: NextConfig = {
  async headers() {
    // A stale service worker would keep serving an old offline page.
    return [
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, must-revalidate" }],
      },
    ];
  },
  async rewrites() {
    return buildRewrites();
  },
};

export default withNextIntl(nextConfig);
