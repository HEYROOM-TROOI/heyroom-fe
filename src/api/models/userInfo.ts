/* eslint-disable */
import type { UserInfoStatus } from './userInfoStatus';

/**
 * @nullable
 */
export type UserInfo = {
  id: string;
  email: string;
  /** @nullable */
  username: string | null;
  /** @nullable */
  first_name: string | null;
  /** @nullable */
  last_name: string | null;
  /** @nullable */
  phone: string | null;
  /** @nullable */
  status: UserInfoStatus;
} | null;
