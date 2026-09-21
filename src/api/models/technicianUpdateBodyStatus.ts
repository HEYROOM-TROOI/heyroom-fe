/* eslint-disable */

export type TechnicianUpdateBodyStatus = typeof TechnicianUpdateBodyStatus[keyof typeof TechnicianUpdateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const TechnicianUpdateBodyStatus = {
  active: 'active',
  inactive: 'inactive',
  on_leave: 'on_leave',
  terminated: 'terminated',
} as const;
