/* eslint-disable */
import type { VietmapPlace } from './vietmapPlace';
import type { Error } from './error';

export interface VietmapPlaceResponse {
  success: boolean;
  data?: VietmapPlace;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
