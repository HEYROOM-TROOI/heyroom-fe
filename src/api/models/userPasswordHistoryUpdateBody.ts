/* eslint-disable */

export interface UserPasswordHistoryUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  password_hash?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  changed_at?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  changed_by?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  reason?: string;
}
