/* eslint-disable */

export interface RefreshTokenAuditLog {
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
  session_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  action: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  ip_address: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_agent: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  platform: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  device_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  previous_token_hash: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  new_token_hash: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  reason: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
