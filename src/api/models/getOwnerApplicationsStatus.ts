/* eslint-disable */

export type GetOwnerApplicationsStatus = typeof GetOwnerApplicationsStatus[keyof typeof GetOwnerApplicationsStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetOwnerApplicationsStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  WITHDRAWN: 'WITHDRAWN',
} as const;
