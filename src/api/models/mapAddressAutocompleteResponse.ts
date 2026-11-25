/* eslint-disable */
import type { MapAddressAutocompleteData } from './mapAddressAutocompleteData';
import type { Error } from './error';

export interface MapAddressAutocompleteResponse {
  success: boolean;
  data?: MapAddressAutocompleteData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
