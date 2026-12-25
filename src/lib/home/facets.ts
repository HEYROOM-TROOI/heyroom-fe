export type ListingFacet = {
  property_type: string;
  city: string;
  count: number;
  /** Published in the last 7 days. */
  new_count: number;
};
export type CityCount = { city: string; count: number; newCount: number };

/** "Thành phố Hồ Chí Minh" / "Tỉnh Đồng Nai" → the short name the search API and filters use. */
export function shortCityName(name: string): string {
  return name.replace(/^(tỉnh|thành phố|tp\.?)\s+/i, "").trim();
}

/** Cities that have open listings (of one type, or all), most listings first; spellings merged. */
export function citiesOf(facets: ListingFacet[], propertyType?: string): CityCount[] {
  const cities = new Map<string, CityCount>();
  for (const facet of facets) {
    if (propertyType && facet.property_type !== propertyType) continue;
    const city = shortCityName(facet.city);
    const total = cities.get(city) ?? { city, count: 0, newCount: 0 };
    total.count += facet.count;
    total.newCount += facet.new_count;
    cities.set(city, total);
  }
  return [...cities.values()].sort(
    (a, b) => b.count - a.count || a.city.localeCompare(b.city, "vi"),
  );
}

export type CityBadge = "most" | "new";

/** One badge per city: "most" for the most listings, "new" for the most new ones among the rest. */
export function cityBadges(cities: CityCount[]): Map<string, CityBadge> {
  const badges = new Map<string, CityBadge>();
  const [top, ...rest] = cities;
  if (top) badges.set(top.city, "most");
  const newest = rest
    .filter((item) => item.newCount > 0)
    .sort((a, b) => b.newCount - a.newCount)[0];
  if (newest) badges.set(newest.city, "new");
  return badges;
}

export function countOf(facets: ListingFacet[], propertyType: string): number {
  return citiesOf(facets, propertyType).reduce((sum, item) => sum + item.count, 0);
}
