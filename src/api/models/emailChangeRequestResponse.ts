/* eslint-disable */
import type { EmailChangeRequestResponseData } from './emailChangeRequestResponseData';
import type { Error } from './error';

export interface EmailChangeRequestResponse {
  success: boolean;
  /** @nullable */
  data?: EmailChangeRequestResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
