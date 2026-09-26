/* eslint-disable */

export type PropertyType = typeof PropertyType[keyof typeof PropertyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PropertyType = {
  HOUSE: 'HOUSE',
  MINI_APARTMENT: 'MINI_APARTMENT',
  DORM: 'DORM',
  OTHER: 'OTHER',
} as const;
