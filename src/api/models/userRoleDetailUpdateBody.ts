/* eslint-disable */

export interface UserRoleDetailUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  user_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  email?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  username?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  role_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  role_name?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  role_description?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  is_primary?: string;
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
  assigned_by_email?: string;
}
