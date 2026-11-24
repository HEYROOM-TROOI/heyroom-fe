import {
  getMapAddressPlace as getGeneratedMapAddressPlace,
  getMapAddressSuggestions as getGeneratedMapAddressSuggestions,
} from "@/api/endpoints/maps";
import type { GetMapAddressSuggestionsParams } from "@/api/models/getMapAddressSuggestionsParams";
import type { MapAddressPlace as GeneratedMapAddressPlace } from "@/api/models/mapAddressPlace";

export type { MapAddressSuggestion } from "@/api/models/mapAddressSuggestion";
export type MapAddressPlace = Exclude<GeneratedMapAddressPlace, null>;

export function getMapAddressSuggestions(
  params: GetMapAddressSuggestionsParams,
  signal?: AbortSignal,
) {
  return getGeneratedMapAddressSuggestions(params, signal);
}

export function getMapAddressPlace(refId: string) {
  return getGeneratedMapAddressPlace({ ref_id: refId });
}
