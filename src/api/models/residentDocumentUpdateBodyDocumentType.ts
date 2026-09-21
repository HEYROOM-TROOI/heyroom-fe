/* eslint-disable */

export type ResidentDocumentUpdateBodyDocumentType = typeof ResidentDocumentUpdateBodyDocumentType[keyof typeof ResidentDocumentUpdateBodyDocumentType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentDocumentUpdateBodyDocumentType = {
  id_card: 'id_card',
  cccd_front: 'cccd_front',
  cccd_back: 'cccd_back',
  portrait: 'portrait',
  passport: 'passport',
  household_registration: 'household_registration',
  temporary_residence: 'temporary_residence',
  contract: 'contract',
  other: 'other',
} as const;
