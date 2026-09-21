/* eslint-disable */

export interface RolePermission {
  id: string;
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
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
