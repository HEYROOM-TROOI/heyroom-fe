/* eslint-disable */

export interface OwnerApplicationCreateBody {
  /**
   * @minLength 8
   * @maxLength 25
   */
  contact_phone: string;
  /**
   * @maxLength 100
   * @nullable
   */
  city?: string | null;
  /**
   * @minimum 1
   * @maximum 10000
   * @nullable
   */
  property_count?: number | null;
  /**
   * @maxLength 3000
   * @nullable
   */
  message?: string | null;
}
