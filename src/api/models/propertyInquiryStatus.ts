/* eslint-disable */

export type PropertyInquiryStatus = typeof PropertyInquiryStatus[keyof typeof PropertyInquiryStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PropertyInquiryStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
  COMPLETED: 'COMPLETED',
} as const;
