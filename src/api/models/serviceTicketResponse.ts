/* eslint-disable */
import type { ServiceTicketResponseData } from './serviceTicketResponseData';
import type { Error } from './error';

export interface ServiceTicketResponse {
  success: boolean;
  data?: ServiceTicketResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
