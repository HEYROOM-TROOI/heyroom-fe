/* eslint-disable */
import type { ResidentDocumentResponseData } from './residentDocumentResponseData';
import type { Error } from './error';

export interface ResidentDocumentResponse {
  success: boolean;
  data?: ResidentDocumentResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
