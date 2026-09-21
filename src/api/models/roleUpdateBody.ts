/* eslint-disable */

export interface RoleUpdateBody {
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
  /**
   * @minLength 1
   * @maxLength 200
   */
  tenant_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  is_system_role?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  scope?: string;
}
