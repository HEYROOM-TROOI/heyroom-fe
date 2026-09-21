/* eslint-disable */
import type { UserPublic } from './userPublic';
import type { WebLoginDataSession } from './webLoginDataSession';

/**
 * @nullable
 */
export type WebLoginData = {
  user: UserPublic;
  session: WebLoginDataSession;
  access_token?: string;
  refresh_token?: string;
} | null;
