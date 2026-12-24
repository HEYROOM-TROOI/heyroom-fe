/* eslint-disable */
import type { ListServiceTicketsScope } from './listServiceTicketsScope';
import type { ServiceTicketStatus } from './serviceTicketStatus';
import type { ServiceTicketCategory } from './serviceTicketCategory';

export type ListServiceTicketsParams = {
/**
 * @pattern ^\d{1,6}$
 */
page?: string;
/**
 * @pattern ^\d{1,3}$
 */
pageSize?: string;
scope?: ListServiceTicketsScope;
status?: ServiceTicketStatus;
category?: ServiceTicketCategory;
};
