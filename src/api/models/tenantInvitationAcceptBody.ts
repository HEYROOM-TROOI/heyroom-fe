/* eslint-disable */

export interface TenantInvitationAcceptBody {
  /** @pattern ^[A-Za-z0-9_-]{43}$ */
  token: string;
  consent: boolean;
  /**
   * @minLength 2
   * @maxLength 200
   */
  full_name: string;
  /**
   * @maxLength 25
   * @nullable
   */
  phone?: string | null;
  /**
   * @maxLength 50
   * @nullable
   */
  id_number?: string | null;
  /** @nullable */
  date_of_birth?: string | null;
  /**
   * @maxLength 200
   * @nullable
   */
  emergency_contact_name?: string | null;
  /**
   * @maxLength 25
   * @nullable
   */
  emergency_contact_phone?: string | null;
}
