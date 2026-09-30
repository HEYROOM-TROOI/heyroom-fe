/* eslint-disable */

export type ResidentStatus = typeof ResidentStatus[keyof typeof ResidentStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING_INVITE: 'PENDING_INVITE',
  MOVED_OUT: 'MOVED_OUT',
  ARCHIVED: 'ARCHIVED',
} as const;
