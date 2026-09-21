/* eslint-disable */

export type DeadLetterItemInvestigationStatus = typeof DeadLetterItemInvestigationStatus[keyof typeof DeadLetterItemInvestigationStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const DeadLetterItemInvestigationStatus = {
  PENDING: 'PENDING',
  INVESTIGATING: 'INVESTIGATING',
  RESOLVED: 'RESOLVED',
  IGNORED: 'IGNORED',
} as const;
