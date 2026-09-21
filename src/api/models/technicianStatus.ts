/* eslint-disable */

export type TechnicianStatus = typeof TechnicianStatus[keyof typeof TechnicianStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const TechnicianStatus = {
  active: 'active',
  inactive: 'inactive',
  on_leave: 'on_leave',
  terminated: 'terminated',
} as const;
