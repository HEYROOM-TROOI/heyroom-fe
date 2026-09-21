/* eslint-disable */

export type ApartmentStatus = typeof ApartmentStatus[keyof typeof ApartmentStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ApartmentStatus = {
  active: 'active',
  inactive: 'inactive',
} as const;
