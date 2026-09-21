/* eslint-disable */

export interface PermissionUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  key?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  resource?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  action?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  name?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  description?: string;
}
