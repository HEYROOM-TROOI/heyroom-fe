/* eslint-disable */

export type ResidentWithResidenceAndDocumentsStatus = typeof ResidentWithResidenceAndDocumentsStatus[keyof typeof ResidentWithResidenceAndDocumentsStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentWithResidenceAndDocumentsStatus = {
  active: 'active',
  inactive: 'inactive',
  pending: 'pending',
  moved_out: 'moved_out',
} as const;
