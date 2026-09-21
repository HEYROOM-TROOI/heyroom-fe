/* eslint-disable */
import type { SystemConfigResponseData } from './systemConfigResponseData';
import type { Error } from './error';

export interface SystemConfigResponse {
  success: boolean;
  data?: SystemConfigResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
