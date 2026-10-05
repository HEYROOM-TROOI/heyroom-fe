/* eslint-disable */

export type BillItemType = typeof BillItemType[keyof typeof BillItemType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillItemType = {
  RENT: 'RENT',
  ELECTRICITY: 'ELECTRICITY',
  WATER: 'WATER',
  SERVICE: 'SERVICE',
  SURCHARGE: 'SURCHARGE',
  DISCOUNT: 'DISCOUNT',
} as const;
