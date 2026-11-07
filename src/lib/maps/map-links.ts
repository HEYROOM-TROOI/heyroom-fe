const VIETMAP_STYLE_URL = "https://maps.vietmap.vn/maps/styles/lm/style.json";

export function getVietmapVectorStyleUrl(
  apiKey = process.env.NEXT_PUBLIC_VIETMAP_TILEMAP_KEY?.trim() ?? "",
): string | null {
  if (!apiKey) return null;

  return `${VIETMAP_STYLE_URL}?${new URLSearchParams({ apikey: apiKey }).toString()}`;
}

export const hasVietmapTilemapKey = Boolean(
  process.env.NEXT_PUBLIC_VIETMAP_TILEMAP_KEY?.trim(),
);

export function getGoogleMapsSearchUrl(latitude: number, longitude: number): string {
  const query = new URLSearchParams({ query: `${latitude},${longitude}` });
  return `https://www.google.com/maps/search/?api=1&${query.toString()}`;
}
