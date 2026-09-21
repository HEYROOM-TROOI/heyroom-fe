/* eslint-disable */

export type RoomCheckoutRequestResponseDataStatus = typeof RoomCheckoutRequestResponseDataStatus[keyof typeof RoomCheckoutRequestResponseDataStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoomCheckoutRequestResponseDataStatus = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
} as const;
