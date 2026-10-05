/* eslint-disable */

export type InternalRentalStatementStatus = typeof InternalRentalStatementStatus[keyof typeof InternalRentalStatementStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const InternalRentalStatementStatus = {
  ISSUED: 'ISSUED',
  VOIDED: 'VOIDED',
} as const;
