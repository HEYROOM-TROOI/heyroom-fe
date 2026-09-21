/* eslint-disable */

export type ListRoomCheckoutRequestsStatus = typeof ListRoomCheckoutRequestsStatus[keyof typeof ListRoomCheckoutRequestsStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ListRoomCheckoutRequestsStatus = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
} as const;
