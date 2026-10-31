/* eslint-disable */
import type { FavoriteMutationResponseData } from './favoriteMutationResponseData';
import type { Error } from './error';

export interface FavoriteMutationResponse {
  success: boolean;
  data?: FavoriteMutationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
