/* eslint-disable */

export type RoommateRequestDetailStatus = typeof RoommateRequestDetailStatus[keyof typeof RoommateRequestDetailStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoommateRequestDetailStatus = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
} as const;
