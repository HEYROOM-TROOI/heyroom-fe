/* eslint-disable */
import type { VietmapAutocompleteData } from './vietmapAutocompleteData';
import type { Error } from './error';

export interface VietmapAutocompleteResponse {
  success: boolean;
  data?: VietmapAutocompleteData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
