export type ListingFacet = { property_type: string; city: string; count: number };
export type CityCount = { city: string; count: number };

/** "Thành phố Hồ Chí Minh" / "Tỉnh Đồng Nai" → the short name the search API and filters use. */
export function shortCityName(name: string): string {
  return name.replace(/^(tỉnh|thành phố|tp\.?)\s+/i, "").trim();
}

/** Cities that have open listings (of one type, or all), most listings first; spellings merged. */
export function citiesOf(facets: ListingFacet[], propertyType?: string): CityCount[] {
  const counts = new Map<string, number>();
  for (const facet of facets) {
    if (propertyType && facet.property_type !== propertyType) continue;
    const city = shortCityName(facet.city);
    counts.set(city, (counts.get(city) ?? 0) + facet.count);
  }
  return [...counts]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, "vi"));
}

export function countOf(facets: ListingFacet[], propertyType: string): number {
  return citiesOf(facets, propertyType).reduce((sum, item) => sum + item.count, 0);
}
