/* eslint-disable */

export type PropertyStatus = typeof PropertyStatus[keyof typeof PropertyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PropertyStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ARCHIVED: 'ARCHIVED',
} as const;
