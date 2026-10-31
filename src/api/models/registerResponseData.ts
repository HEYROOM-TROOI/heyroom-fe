/* eslint-disable */

/**
 * @nullable
 */
export type RegisterResponseData = {
  id: string;
  email: string;
  /** @nullable */
  username: string | null;
  status: string;
  verification_sent: boolean;
} | null;
