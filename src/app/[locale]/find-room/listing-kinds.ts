export const listingKinds = [
  { value: "room", label: "kindRoom", type: "DORM" },
  { value: "studio", label: "kindStudio", type: "MINI_APARTMENT" },
  { value: "house", label: "kindHouse", type: "HOUSE" },
] as const;

export function listingKindFilters(kind: string) {
  const selected = new Set(kind.split(","));
  const types = listingKinds
    .filter(({ value }) => selected.has(value))
    .map(({ type }) => type);
  return types.length > 1
    ? { property_types: types.join(",") }
    : types[0]
      ? { property_type: types[0] }
      : {};
}
