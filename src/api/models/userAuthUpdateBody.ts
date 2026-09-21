/* eslint-disable */

export interface UserAuthUpdateBody {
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
  last_login_at?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  password_changed_at?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  login_attempts?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  locked_until?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  twofa_secret?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  twofa_enabled?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  twofa_method?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  is_oauth_only?: string;
}
