/* eslint-disable */

export interface RegisterBody {
  email: string;
  /**
   * @minLength 8
   * @maxLength 128
   */
  password: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  /** @pattern ^(0\d{9}|\+84\d{9}|\+?[1-9]\d{9,14})$ */
  phone?: string;
}
