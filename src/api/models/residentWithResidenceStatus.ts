/* eslint-disable */

export type ResidentWithResidenceStatus = typeof ResidentWithResidenceStatus[keyof typeof ResidentWithResidenceStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentWithResidenceStatus = {
  active: 'active',
  inactive: 'inactive',
  pending: 'pending',
  moved_out: 'moved_out',
} as const;
