/* eslint-disable */

export interface UserUpdateBody {
  /**
   * @minLength 3
   * @maxLength 50
   */
  username?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  first_name?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  last_name?: string;
  /** @nullable */
  avatar_id?: string | null;
}
