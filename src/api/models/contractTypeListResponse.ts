/* eslint-disable */
import type { ContractTypeListData } from './contractTypeListData';
import type { Error } from './error';

export interface ContractTypeListResponse {
  success: boolean;
  data?: ContractTypeListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
