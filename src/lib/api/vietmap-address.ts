import {
  getVietmapAddressPlace as getGeneratedVietmapAddressPlace,
  getVietmapAddressSuggestions as getGeneratedVietmapAddressSuggestions,
} from "@/api/endpoints/maps";
import type { GetVietmapAddressSuggestionsParams } from "@/api/models/getVietmapAddressSuggestionsParams";
import type { VietmapPlace as GeneratedVietmapPlace } from "@/api/models/vietmapPlace";

export type { VietmapSuggestion } from "@/api/models/vietmapSuggestion";
export type VietmapPlace = Exclude<GeneratedVietmapPlace, null>;

export function getVietmapAddressSuggestions(
  params: GetVietmapAddressSuggestionsParams,
  signal?: AbortSignal,
) {
  return getGeneratedVietmapAddressSuggestions(params, signal);
}

export function getVietmapAddressPlace(refId: string) {
  return getGeneratedVietmapAddressPlace({ ref_id: refId });
}
