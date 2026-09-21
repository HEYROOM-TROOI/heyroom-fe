/* eslint-disable */
import type { ResidentDocumentDocumentType } from './residentDocumentDocumentType';

export interface ResidentDocument {
  id: string;
  resident_id: string;
  file_id: string;
  document_type: ResidentDocumentDocumentType;
  /** @nullable */
  document_name: string | null;
  /** @nullable */
  description: string | null;
  is_primary: boolean;
  /** @nullable */
  issued_date: string | null;
  /** @nullable */
  expiry_date: string | null;
  /** @nullable */
  verified_at: string | null;
  /** @nullable */
  verified_by: string | null;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
