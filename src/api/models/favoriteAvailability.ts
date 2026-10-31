/* eslint-disable */

export type FavoriteAvailability = typeof FavoriteAvailability[keyof typeof FavoriteAvailability];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const FavoriteAvailability = {
  AVAILABLE: 'AVAILABLE',
  UNAVAILABLE: 'UNAVAILABLE',
} as const;
