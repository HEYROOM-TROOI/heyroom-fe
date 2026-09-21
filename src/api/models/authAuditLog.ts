/* eslint-disable */

export interface AuthAuditLog {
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
  device_info: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  success: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  failure_reason: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  session_id: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
