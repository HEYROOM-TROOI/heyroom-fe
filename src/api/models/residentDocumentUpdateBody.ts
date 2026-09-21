/* eslint-disable */
import type { ResidentDocumentUpdateBodyDocumentType } from './residentDocumentUpdateBodyDocumentType';
import type { ResidentDocumentUpdateBodyStatus } from './residentDocumentUpdateBodyStatus';

export interface ResidentDocumentUpdateBody {
  file_id?: string;
  document_type?: ResidentDocumentUpdateBodyDocumentType;
  /**
   * @maxLength 255
   * @nullable
   */
  document_name?: string | null;
  /** @nullable */
  description?: string | null;
  is_primary?: boolean;
  issued_date?: string;
  expiry_date?: string;
  status?: ResidentDocumentUpdateBodyStatus;
}
