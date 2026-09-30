/* eslint-disable */

export interface UserRoleCreateBody {
  user_id: string;
  role_id: string;
  assigned_at?: string;
  /** @nullable */
  assigned_by?: string | null;
  is_primary?: boolean;
}
