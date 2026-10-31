/* eslint-disable */
import type { FavoriteStatusResponseData } from './favoriteStatusResponseData';
import type { Error } from './error';

export interface FavoriteStatusResponse {
  success: boolean;
  /** @nullable */
  data?: FavoriteStatusResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
