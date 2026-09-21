/* eslint-disable */
import type { ContractResponseData } from './contractResponseData';
import type { Error } from './error';

export interface ContractResponse {
  success: boolean;
  data?: ContractResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
