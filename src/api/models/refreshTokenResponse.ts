/* eslint-disable */
import type { RefreshTokenData } from './refreshTokenData';
import type { Error } from './error';

export interface RefreshTokenResponse {
  success: boolean;
  data?: RefreshTokenData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
