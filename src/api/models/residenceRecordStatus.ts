/* eslint-disable */

export type ResidenceRecordStatus = typeof ResidenceRecordStatus[keyof typeof ResidenceRecordStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidenceRecordStatus = {
  NOT_AVAILABLE: 'NOT_AVAILABLE',
  IN_PROGRESS: 'IN_PROGRESS',
  AVAILABLE: 'AVAILABLE',
} as const;
