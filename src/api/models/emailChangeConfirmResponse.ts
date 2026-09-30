/* eslint-disable */
import type { EmailChangeConfirmResponseData } from './emailChangeConfirmResponseData';
import type { Error } from './error';

export interface EmailChangeConfirmResponse {
  success: boolean;
  /** @nullable */
  data?: EmailChangeConfirmResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
