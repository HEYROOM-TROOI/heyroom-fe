/** Only accept a same-origin relative path for an explicitly requested post-login destination. */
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
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}
