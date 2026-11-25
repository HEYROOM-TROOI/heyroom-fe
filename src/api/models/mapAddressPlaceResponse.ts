/* eslint-disable */
import type { MapAddressPlace } from './mapAddressPlace';
import type { Error } from './error';

export interface MapAddressPlaceResponse {
  success: boolean;
  data?: MapAddressPlace;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
