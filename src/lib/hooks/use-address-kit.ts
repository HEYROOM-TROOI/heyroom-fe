import { useQuery } from "@tanstack/react-query";
import {
  addressKitCommuneListSchema,
  addressKitProvinceListSchema,
} from "@/lib/validations/address-kit";

const addressKitKeys = {
  provinces: ["address-kit", "provinces"] as const,
  communes: (provinceCode: string) => ["address-kit", "communes", provinceCode] as const,
};

async function getJson(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`Address directory request failed (${response.status})`);
  return response.json();
}

export function useAddressKitProvinces() {
  return useQuery({
    queryKey: addressKitKeys.provinces,
    queryFn: async ({ signal }) =>
      addressKitProvinceListSchema.parse(await getJson("/api/address-kit/provinces", signal)),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useAddressKitCommunes(provinceCode: string) {
  return useQuery({
    queryKey: addressKitKeys.communes(provinceCode),
    queryFn: async ({ signal }) =>
      addressKitCommuneListSchema.parse(
        await getJson(`/api/address-kit/provinces/${provinceCode}/communes`, signal),
      ),
    enabled: Boolean(provinceCode),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
