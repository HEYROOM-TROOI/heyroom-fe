/* eslint-disable */

export type ServiceTicketCategory = typeof ServiceTicketCategory[keyof typeof ServiceTicketCategory];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ServiceTicketCategory = {
  IOT_DEVICE: 'IOT_DEVICE',
  BUG: 'BUG',
} as const;
