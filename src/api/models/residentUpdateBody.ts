/* eslint-disable */
import type { ResidentUpdateBodyStatus } from './residentUpdateBodyStatus';

export interface ResidentUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  full_name?: string;
  /** @maxLength 255 */
  email?: string;
  /** @maxLength 50 */
  id_card?: string;
  date_of_birth?: string;
  /** @maxLength 100 */
  nationality?: string;
  /** @maxLength 255 */
  job?: string;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version?: number;
  /** @maxLength 200 */
  emergency_contact_name?: string;
  /** @maxLength 25 */
  emergency_contact_phone?: string;
  /** @maxLength 100 */
  emergency_contact_relationship?: string;
  status?: ResidentUpdateBodyStatus;
  avatar_id?: string;
}
