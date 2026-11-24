export function getTrackAsiaStyleUrl(): string | undefined {
  const key = process.env.NEXT_PUBLIC_TRACKASIA_MAP_KEY?.trim();
  if (!key) return undefined;

  const url = new URL("https://maps.track-asia.com/styles/v2/streets.json");
  url.searchParams.set("key", key);
  return url.toString();
}

export function getTrackAsiaLocationUrl(latitude: number, longitude: number): string {
  const url = new URL("https://maps.track-asia.com/embed/");
  url.search = new URLSearchParams({
    lat: String(latitude),
    lng: String(longitude),
    zoom: "17",
  }).toString();
  return url.toString();
}
