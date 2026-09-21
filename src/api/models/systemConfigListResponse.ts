/* eslint-disable */
import type { SystemConfigListResponseData } from './systemConfigListResponseData';
import type { Error } from './error';

export interface SystemConfigListResponse {
  success: boolean;
  /** @nullable */
  data?: SystemConfigListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
