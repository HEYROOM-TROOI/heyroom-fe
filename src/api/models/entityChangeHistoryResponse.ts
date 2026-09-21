/* eslint-disable */
import type { EntityChangeHistoryData } from './entityChangeHistoryData';
import type { Error } from './error';

export interface EntityChangeHistoryResponse {
  success: boolean;
  data?: EntityChangeHistoryData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
