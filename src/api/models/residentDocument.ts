/* eslint-disable */
import type { ResidentDocumentType } from './residentDocumentType';

export interface ResidentDocument {
  id: string;
  resident_id: string;
  property_id: string;
  file_id: string;
  document_type: ResidentDocumentType;
  /** @nullable */
  document_name: string | null;
  /** @nullable */
  issued_date: string | null;
  /** @nullable */
  expiry_date: string | null;
  is_primary: boolean;
  /** @nullable */
  verified_at: string | null;
}
