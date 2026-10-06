/* eslint-disable */
import type { ResidentDocumentType } from './residentDocumentType';

export interface ResidentDocumentCreateBody {
  property_id: string;
  file_id: string;
  document_type: ResidentDocumentType;
  /**
   * @maxLength 255
   * @nullable
   */
  document_name?: string | null;
  /** @nullable */
  issued_date?: string | null;
  /** @nullable */
  expiry_date?: string | null;
  is_primary?: boolean;
}
