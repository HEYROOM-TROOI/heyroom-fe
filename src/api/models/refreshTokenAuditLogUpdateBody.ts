/* eslint-disable */

export interface RefreshTokenAuditLogUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  session_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  action?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  ip_address?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_agent?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  platform?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  device_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  previous_token_hash?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  new_token_hash?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  reason?: string;
}
