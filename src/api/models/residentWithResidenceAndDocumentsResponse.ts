/* eslint-disable */
import type { ResidentWithResidenceAndDocuments } from './residentWithResidenceAndDocuments';
import type { Error } from './error';

export interface ResidentWithResidenceAndDocumentsResponse {
  success: boolean;
  data?: ResidentWithResidenceAndDocuments;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
