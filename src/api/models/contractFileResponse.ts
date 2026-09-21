/* eslint-disable */
import type { ContractFileResponseData } from './contractFileResponseData';
import type { Error } from './error';

export interface ContractFileResponse {
  success: boolean;
  data?: ContractFileResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
