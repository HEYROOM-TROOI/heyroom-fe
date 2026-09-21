/* eslint-disable */
import type { UserInfo } from './userInfo';
import type { ResidentWithResidenceAndDocumentsStatus } from './residentWithResidenceAndDocumentsStatus';
import type { ResidenceInfo } from './residenceInfo';
import type { ResidentResidenceRecordDetail } from './residentResidenceRecordDetail';
import type { ResidentDocument } from './residentDocument';

/**
 * @nullable
 */
export type ResidentWithResidenceAndDocuments = {
  id: string;
  /** @nullable */
  user_id: string | null;
  user?: UserInfo;
  full_name: string;
  /** @nullable */
  email: string | null;
  /** @nullable */
  phone: string | null;
  /** @nullable */
  id_card: string | null;
  /** @nullable */
  date_of_birth: string | null;
  /** @nullable */
  emergency_contact_name: string | null;
  /** @nullable */
  emergency_contact_phone: string | null;
  /** @nullable */
  emergency_contact_relationship: string | null;
  status: ResidentWithResidenceAndDocumentsStatus;
  /**
   * Latest roommate request associated with this resident, if any.
   * @nullable
   */
  roommate_request_id: string | null;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
  residences: ResidenceInfo[];
  residence_record: ResidentResidenceRecordDetail;
  documents?: ResidentDocument[];
} | null;
