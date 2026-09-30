/* eslint-disable */
import type { PermissionKey } from './permissionKey';

export interface Permission {
  id: string;
  key: PermissionKey;
  /**
   * @minLength 1
   * @maxLength 100
   */
  resource: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  action: string;
  /**
   * @minLength 1
   * @maxLength 100
   * @nullable
   */
  name: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  description: string | null;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
