/* eslint-disable */
import type { ContractTypeListResponseData } from './contractTypeListResponseData';
import type { Error } from './error';

export interface ContractTypeListResponse {
  success: boolean;
  /** @nullable */
  data?: ContractTypeListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
