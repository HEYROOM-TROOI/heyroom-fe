import { isAppLocale } from "@/i18n/routing";

/**
 * Only accept a same-origin relative path for an explicitly requested post-login destination. The locale is taken
 * off (window.location has it), because the locale-aware router puts it back.
 */
export function safeReturnTo(candidate: string | null | undefined): string | null {
  if (
    !candidate ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return null;
  }
  try {
    const parsed = new URL(candidate, "https://heyroom.invalid");
    if (parsed.origin !== "https://heyroom.invalid") return null;
    const segments = parsed.pathname.split("/");
    if (isAppLocale(segments[1])) segments.splice(1, 1);
    const path = segments.join("/") || "/";
    // "/vi//other.site" must not turn into "//other.site".
    if (path.startsWith("//")) return null;
    return `${path}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}
