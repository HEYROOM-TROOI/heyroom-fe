/* eslint-disable */

export interface UserPasswordHistory {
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
  password_hash: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  changed_at: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  changed_by: string;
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
