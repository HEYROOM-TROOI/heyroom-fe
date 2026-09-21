/* eslint-disable */
import type { RefreshTokenDataSession } from './refreshTokenDataSession';
import type { RefreshTokenDataTokenType } from './refreshTokenDataTokenType';

/**
 * @nullable
 */
export type RefreshTokenData = {
  session: RefreshTokenDataSession;
  access_token?: string;
  refresh_token?: string;
  token_type?: RefreshTokenDataTokenType;
} | null;
