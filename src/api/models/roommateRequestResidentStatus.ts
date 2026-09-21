/* eslint-disable */

export type RoommateRequestResidentStatus = typeof RoommateRequestResidentStatus[keyof typeof RoommateRequestResidentStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoommateRequestResidentStatus = {
  active: 'active',
  inactive: 'inactive',
  moved_out: 'moved_out',
  pending: 'pending',
} as const;
