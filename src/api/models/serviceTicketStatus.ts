/* eslint-disable */

export type ServiceTicketStatus = typeof ServiceTicketStatus[keyof typeof ServiceTicketStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ServiceTicketStatus = {
  NEW: 'NEW',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
} as const;
