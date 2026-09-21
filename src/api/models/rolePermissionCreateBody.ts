/* eslint-disable */

export interface RolePermissionCreateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  role_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  permission_id: string;
}
