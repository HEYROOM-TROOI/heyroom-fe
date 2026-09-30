/* eslint-disable */
import type { ResidentStatus } from './residentStatus';
import type { ResidentPropertyAccess } from './residentPropertyAccess';
import type { ResidentStay } from './residentStay';
import type { ResidentDocument } from './residentDocument';
import type { ResidentResidenceRecordSummary } from './residentResidenceRecordSummary';

export interface Resident {
  id: string;
  user_id: string;
  full_name: string;
  /** @nullable */
  email: string | null;
  /** @nullable */
  phone: string | null;
  /** @nullable */
  id_number: string | null;
  /** @nullable */
  date_of_birth: string | null;
  /** @nullable */
  gender: string | null;
  /** @nullable */
  emergency_contact_name: string | null;
  /** @nullable */
  emergency_contact_phone: string | null;
  /** @nullable */
  emergency_contact_relation: string | null;
  status: ResidentStatus;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  property_access?: ResidentPropertyAccess[];
  stays?: ResidentStay[];
  documents?: ResidentDocument[];
  residence_records?: ResidentResidenceRecordSummary[];
}
