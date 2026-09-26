/* eslint-disable */

export type BedStatus = typeof BedStatus[keyof typeof BedStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BedStatus = {
  AVAILABLE: 'AVAILABLE',
  RESERVED: 'RESERVED',
  OCCUPIED: 'OCCUPIED',
  MAINTENANCE: 'MAINTENANCE',
} as const;
