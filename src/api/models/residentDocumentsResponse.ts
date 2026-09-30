/* eslint-disable */
import type { ResidentDocument } from './residentDocument';
import type { ResidentDocumentsResponseErrorsItem } from './residentDocumentsResponseErrorsItem';

export interface ResidentDocumentsResponse {
  success: boolean;
  /** @nullable */
  data?: ResidentDocument[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: ResidentDocumentsResponseErrorsItem[] | null;
}
