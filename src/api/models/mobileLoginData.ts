/* eslint-disable */
import type { UserPublic } from './userPublic';
import type { MobileLoginDataTokenType } from './mobileLoginDataTokenType';

/**
 * @nullable
 */
export type MobileLoginData = {
  user: UserPublic;
  access_token: string;
  refresh_token: string;
  token_type: MobileLoginDataTokenType;
} | null;
