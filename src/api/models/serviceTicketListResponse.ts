/* eslint-disable */
import type { ServiceTicketListResponseData } from './serviceTicketListResponseData';
import type { Error } from './error';

export interface ServiceTicketListResponse {
  success: boolean;
  /** @nullable */
  data?: ServiceTicketListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
