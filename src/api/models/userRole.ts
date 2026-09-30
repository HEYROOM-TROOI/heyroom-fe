/* eslint-disable */

export type UserRole = typeof UserRole[keyof typeof UserRole];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const UserRole = {
  admin: 'admin',
  owner: 'owner',
  staff: 'staff',
  tenant: 'tenant',
} as const;
