/* eslint-disable */

export interface UserRoleUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  role_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  assigned_at?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  assigned_by?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  is_primary?: string;
}
