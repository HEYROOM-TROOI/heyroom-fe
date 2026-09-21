/* eslint-disable */

export type ResidentDocumentDocumentType = typeof ResidentDocumentDocumentType[keyof typeof ResidentDocumentDocumentType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentDocumentDocumentType = {
  id_card: 'id_card',
  cccd_front: 'cccd_front',
  cccd_back: 'cccd_back',
  portrait: 'portrait',
  passport: 'passport',
  household_registration: 'household_registration',
  temporary_residence: 'temporary_residence',
  contract: 'contract',
  bicycle: 'bicycle',
  motorcycle: 'motorcycle',
  car: 'car',
  other: 'other',
} as const;
