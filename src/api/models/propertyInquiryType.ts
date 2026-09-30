/* eslint-disable */

export type PropertyInquiryType = typeof PropertyInquiryType[keyof typeof PropertyInquiryType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PropertyInquiryType = {
  VIEWING: 'VIEWING',
  RENTAL: 'RENTAL',
} as const;
