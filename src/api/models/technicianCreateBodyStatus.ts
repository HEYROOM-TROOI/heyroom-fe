/* eslint-disable */

export type TechnicianCreateBodyStatus = typeof TechnicianCreateBodyStatus[keyof typeof TechnicianCreateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const TechnicianCreateBodyStatus = {
  active: 'active',
  inactive: 'inactive',
  on_leave: 'on_leave',
  terminated: 'terminated',
} as const;
