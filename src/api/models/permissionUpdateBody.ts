/* eslint-disable */
import type { PermissionKey } from './permissionKey';

export interface PermissionUpdateBody {
  key?: PermissionKey;
  /**
   * @minLength 1
   * @maxLength 100
   */
  resource?: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  action?: string;
  /**
   * @minLength 1
   * @maxLength 100
   * @nullable
   */
  name?: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  description?: string | null;
}
