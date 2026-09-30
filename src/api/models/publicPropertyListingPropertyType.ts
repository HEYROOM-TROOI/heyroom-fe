/* eslint-disable */

export type PublicPropertyListingPropertyType = typeof PublicPropertyListingPropertyType[keyof typeof PublicPropertyListingPropertyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PublicPropertyListingPropertyType = {
  HOUSE: 'HOUSE',
  MINI_APARTMENT: 'MINI_APARTMENT',
  DORM: 'DORM',
  OTHER: 'OTHER',
} as const;
