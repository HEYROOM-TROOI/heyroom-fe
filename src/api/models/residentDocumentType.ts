/* eslint-disable */

export type ResidentDocumentType = typeof ResidentDocumentType[keyof typeof ResidentDocumentType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentDocumentType = {
  CCCD: 'CCCD',
  PASSPORT: 'PASSPORT',
  CONTRACT_SCAN: 'CONTRACT_SCAN',
  OTHER: 'OTHER',
} as const;
