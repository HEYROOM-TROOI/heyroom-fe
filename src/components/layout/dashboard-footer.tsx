"use client";

import { useLocale } from "next-intl";
import { useSiteSettings } from "@/lib/site-settings/context";
import { pickLocalized, renderTemplate } from "@/lib/site-settings/render-template";
import pkg from "../../../package.json";

/**
 * Bottom strip of the dashboard content area: left = configurable copyright,
 * right = optional right_text + version badge. Driven by SEO & Footer settings.
 */
export function DashboardFooter() {
  const locale = useLocale();
  const settings = useSiteSettings();
  const dashboard = settings?.value?.dashboard_footer;
  const companyName = settings?.company_name ?? "HeyRoom";

  const copyright = renderTemplate(
    pickLocalized(dashboard?.copyright, locale) ?? "© {year} {site_name}",
    {
      year: String(new Date().getFullYear()),
      site_name: "HeyRoom",
      company_name: companyName,
    },
  );
  const rightText = pickLocalized(dashboard?.right_text, locale);
  const showVersion = dashboard?.show_version !== false;

  return (
    <footer
      className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-4 text-xs"
      style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
    >
      <span>{copyright}</span>
      <span className="flex items-center gap-2">
        {rightText && <span>{rightText}</span>}
        {showVersion && (
          <span
            className="rounded-full border px-2 py-0.5 text-[11px]"
            style={{ borderColor: "var(--border)" }}
          >
            v{pkg.version}
          </span>
        )}
      </span>
    </footer>
  );
}
