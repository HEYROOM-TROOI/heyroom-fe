/* eslint-disable */
import type { ContractListResponseData } from './contractListResponseData';
import type { Error } from './error';

export interface ContractListResponse {
  success: boolean;
  /** @nullable */
  data?: ContractListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
