/* eslint-disable */

export interface UserSession {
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
  token_version: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  status: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  device_info: string;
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
  expires_at: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  refresh_expires_at: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  last_activity_at: string;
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
  device_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  revoked_at: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  logged_out_at: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  tenant_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  refresh_token_hash: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  access_token_hash: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
