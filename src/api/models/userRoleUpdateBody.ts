/* eslint-disable */

export interface UserRoleUpdateBody {
  user_id?: string;
  role_id?: string;
  assigned_at?: string;
  /** @nullable */
  assigned_by?: string | null;
  is_primary?: boolean;
}
