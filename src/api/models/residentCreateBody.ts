/* eslint-disable */
import type { ResidentStatus } from './residentStatus';
import type { ResidentInitialStayCreateBody } from './residentInitialStayCreateBody';

export interface ResidentCreateBody {
  property_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  full_name: string;
  user_id?: string;
  /**
   * @maxLength 255
   * @nullable
   */
  email?: string | null;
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
   * @maxLength 20
   * @nullable
   */
  gender?: string | null;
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
  /**
   * @maxLength 100
   * @nullable
   */
  emergency_contact_relation?: string | null;
  status?: ResidentStatus;
  initial_stay?: ResidentInitialStayCreateBody;
}
