/* eslint-disable */
import type { ContractEvent } from './contractEvent';
import type { Error } from './error';

export interface ContractEventsResponse {
  success: boolean;
  /** @nullable */
  data?: ContractEvent[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
