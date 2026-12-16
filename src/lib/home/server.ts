import baseConfig from "@/lib/configs/base";
import type { PublicPromotions } from "@/lib/api/promotions";
import type { ListingFacet } from "./facets";

/** Homepage data is optional decoration: any failure hides that section instead of breaking the page. */
async function read<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${baseConfig.backendDomain}/api/v1/public/${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;
    const body = (await res.json()) as { data?: T | null };
    return body.data ?? fallback;
  } catch {
    return fallback;
  }
}

export async function getHomeData() {
  const [promotions, facets] = await Promise.all([
    read<PublicPromotions>("promotions", { banners: [], vouchers: [] }),
    read<ListingFacet[]>("listings/facets", []),
  ]);
  return { promotions, facets };
}
