/* eslint-disable */
import type { ServiceTicket } from './serviceTicket';
import type { ServiceTicketListResponseDataSummary } from './serviceTicketListResponseDataSummary';

/**
 * @nullable
 */
export type ServiceTicketListResponseData = {
  count: number;
  rows: ServiceTicket[];
  page: number;
  pageSize: number;
  summary: ServiceTicketListResponseDataSummary;
} | null;
