/* eslint-disable */
import type { FavoriteListResponseData } from './favoriteListResponseData';
import type { Error } from './error';

export interface FavoriteListResponse {
  success: boolean;
  /** @nullable */
  data?: FavoriteListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
