/* eslint-disable */

export type ContractStatus = typeof ContractStatus[keyof typeof ContractStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractStatus = {
  DRAFT: 'DRAFT',
  PENDING_SIGNATURE: 'PENDING_SIGNATURE',
  SIGNED: 'SIGNED',
  ACTIVE: 'ACTIVE',
  ENDING_SOON: 'ENDING_SOON',
  ENDED: 'ENDED',
  TERMINATED: 'TERMINATED',
  ARCHIVED: 'ARCHIVED',
  CANCELLED: 'CANCELLED',
} as const;
