/* eslint-disable */

export type RoommateRequestListItemStatus = typeof RoommateRequestListItemStatus[keyof typeof RoommateRequestListItemStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoommateRequestListItemStatus = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
} as const;
