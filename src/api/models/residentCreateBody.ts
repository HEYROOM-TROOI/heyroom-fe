/* eslint-disable */
import type { ResidentCreateBodyStatus } from './residentCreateBodyStatus';

export interface ResidentCreateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  full_name: string;
  /** @maxLength 255 */
  email?: string;
  /** @maxLength 25 */
  phone?: string;
  /** @maxLength 50 */
  id_card?: string;
  date_of_birth?: string;
  /** @maxLength 100 */
  nationality?: string;
  /** @maxLength 255 */
  job?: string;
  /** @maxLength 200 */
  emergency_contact_name?: string;
  /** @maxLength 25 */
  emergency_contact_phone?: string;
  /** @maxLength 100 */
  emergency_contact_relationship?: string;
  status?: ResidentCreateBodyStatus;
  bed_ids?: string[];
  move_in_at?: string;
}
