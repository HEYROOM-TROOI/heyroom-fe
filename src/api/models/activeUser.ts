/* eslint-disable */

export interface ActiveUser {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  email: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  username: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  first_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  last_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  primary_role_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  last_login_at: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
