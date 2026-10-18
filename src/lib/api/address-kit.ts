import baseConfig from "@/lib/configs/base";
import {
  addressKitCommunesSchema,
  addressKitProvincesSchema,
} from "@/lib/validations/address-kit";

const EFFECTIVE_DATE = "latest";

async function addressKitRequest(path: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(`${baseConfig.addressKitDomain}/${EFFECTIVE_DATE}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) throw new Error(`AddressKit request failed (${response.status})`);
  return response.json();
}

export async function getAddressKitProvinces(signal?: AbortSignal) {
  const payload = await addressKitRequest("/provinces", signal);
  return addressKitProvincesSchema.parse(payload).provinces;
}

export async function getAddressKitCommunes(provinceCode: string, signal?: AbortSignal) {
  const payload = await addressKitRequest(
    `/provinces/${encodeURIComponent(provinceCode)}/communes`,
    signal,
  );
  return addressKitCommunesSchema.parse(payload).communes;
}
