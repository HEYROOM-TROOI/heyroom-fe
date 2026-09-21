/* eslint-disable */

/**
 * @nullable
 */
export type UserInfoStatus = typeof UserInfoStatus[keyof typeof UserInfoStatus] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const UserInfoStatus = {
  active: 'active',
  inactive: 'inactive',
  suspended: 'suspended',
  pending_verification: 'pending_verification',
} as const;
