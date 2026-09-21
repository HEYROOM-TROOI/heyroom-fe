/* eslint-disable */
import type { FileVariantListData } from './fileVariantListData';
import type { Error } from './error';

export interface FileVariantListResponse {
  success: boolean;
  data?: FileVariantListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
