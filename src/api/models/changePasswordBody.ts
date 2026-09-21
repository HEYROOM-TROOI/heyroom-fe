/* eslint-disable */

export interface ChangePasswordBody {
  /**
   * @minLength 1
   * @maxLength 128
   */
  old_password: string;
  /**
   * @minLength 8
   * @maxLength 128
   */
  new_password: string;
}
