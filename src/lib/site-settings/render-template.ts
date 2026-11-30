type TemplateVars = {
  year: number | string;
  site_name?: string;
  company_name?: string;
};

const PLACEHOLDER = /\{(year|site_name|company_name)\}/g;

/**
 * Replaces {year}, {site_name} and {company_name} in footer templates.
 * Unknown placeholders and unset variables are left untouched.
 */
export function renderTemplate(text: string | null | undefined, vars: TemplateVars): string {
  if (!text) return "";
  return text.replace(PLACEHOLDER, (match, key: keyof TemplateVars) =>
    vars[key] != null ? String(vars[key]) : match,
  );
}

type Localized = { vi?: string | null; en?: string | null } | null | undefined;

/** Picks the locale string; empty/whitespace and missing values become null. */
export function pickLocalized(l: Localized, locale: string): string | null {
  if (!l) return null;
  const value = locale === "en" ? l.en : l.vi;
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
