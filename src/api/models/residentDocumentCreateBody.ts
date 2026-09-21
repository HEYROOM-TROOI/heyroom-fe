/* eslint-disable */
import type { ResidentDocumentCreateBodyDocumentType } from './residentDocumentCreateBodyDocumentType';

export interface ResidentDocumentCreateBody {
  file_id: string;
  document_type: ResidentDocumentCreateBodyDocumentType;
  /** @maxLength 255 */
  document_name?: string;
  description?: string;
  is_primary?: boolean;
}
