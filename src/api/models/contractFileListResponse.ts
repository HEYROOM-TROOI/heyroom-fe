/* eslint-disable */
import type { ContractFileListResponseData } from './contractFileListResponseData';
import type { Error } from './error';

export interface ContractFileListResponse {
  success: boolean;
  /** @nullable */
  data?: ContractFileListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
