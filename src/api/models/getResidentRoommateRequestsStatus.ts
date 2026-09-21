/* eslint-disable */

export type GetResidentRoommateRequestsStatus = typeof GetResidentRoommateRequestsStatus[keyof typeof GetResidentRoommateRequestsStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetResidentRoommateRequestsStatus = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
} as const;
