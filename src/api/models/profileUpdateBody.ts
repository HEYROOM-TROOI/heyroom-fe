/* eslint-disable */

export interface ProfileUpdateBody {
  /**
   * @minLength 3
   * @maxLength 50
   * @nullable
   */
  username?: string | null;
  /**
   * @maxLength 100
   * @nullable
   */
  first_name?: string | null;
  /**
   * @maxLength 100
   * @nullable
   */
  last_name?: string | null;
  /**
   * @maxLength 20
   * @nullable
   */
  phone?: string | null;
  /**
   * @maxLength 1000
   * @nullable
   */
  profile_address?: string | null;
  /** @nullable */
  avatar_id?: string | null;
}
