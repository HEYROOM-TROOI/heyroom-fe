/* eslint-disable */

export type ResidentStatus = typeof ResidentStatus[keyof typeof ResidentStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentStatus = {
  active: 'active',
  inactive: 'inactive',
  pending: 'pending',
  moved_out: 'moved_out',
} as const;
