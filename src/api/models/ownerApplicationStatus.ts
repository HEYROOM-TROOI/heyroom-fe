/* eslint-disable */

export type OwnerApplicationStatus = typeof OwnerApplicationStatus[keyof typeof OwnerApplicationStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const OwnerApplicationStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  WITHDRAWN: 'WITHDRAWN',
} as const;
