/* eslint-disable */
import type { FileVariantResponseData } from './fileVariantResponseData';
import type { Error } from './error';

export interface FileVariantResponse {
  success: boolean;
  data?: FileVariantResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
