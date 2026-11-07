/** Join public listing address fields without repeating hierarchy stored in address_line. */
export function formatPublicListingAddress(
  ...parts: Array<string | null | undefined>
): string {
  const seen = new Set<string>();

  return parts
    .flatMap((part) => (part ?? "").split(","))
    .map((part) => part.trim().replace(/\s+/g, " "))
    .filter((part) => {
      if (!part) return false;
      const normalized = part.toLocaleLowerCase("vi");
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    })
    .join(", ");
}
