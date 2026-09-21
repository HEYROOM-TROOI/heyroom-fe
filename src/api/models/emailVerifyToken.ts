/* eslint-disable */

export interface EmailVerifyToken {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  token_hash: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  expires_at: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  used_at: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
