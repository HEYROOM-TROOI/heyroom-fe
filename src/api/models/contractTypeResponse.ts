/* eslint-disable */
import type { ContractTypeResponseData } from './contractTypeResponseData';
import type { Error } from './error';

export interface ContractTypeResponse {
  success: boolean;
  data?: ContractTypeResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
