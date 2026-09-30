/* eslint-disable */

export type RoleScope = typeof RoleScope[keyof typeof RoleScope];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoleScope = {
  global: 'global',
  PROPERTY: 'PROPERTY',
  PROPERTY_OR_BUILDING: 'PROPERTY_OR_BUILDING',
  SELF: 'SELF',
} as const;
