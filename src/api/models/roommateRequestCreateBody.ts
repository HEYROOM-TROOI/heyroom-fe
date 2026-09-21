/* eslint-disable */

export interface RoommateRequestCreateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  full_name: string;
  /**
   * @minLength 1
   * @maxLength 25
   */
  phone?: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  id_card?: string;
  date_of_birth?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  nationality?: string;
  /**
   * @minLength 1
   * @maxLength 255
   */
  job?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  relationship?: string;
}
