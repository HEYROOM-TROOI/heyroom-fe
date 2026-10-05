/* eslint-disable */

export type GetOwnerDirectoryStatus = typeof GetOwnerDirectoryStatus[keyof typeof GetOwnerDirectoryStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetOwnerDirectoryStatus = {
  active: 'active',
  inactive: 'inactive',
  suspended: 'suspended',
  pending_verification: 'pending_verification',
} as const;
