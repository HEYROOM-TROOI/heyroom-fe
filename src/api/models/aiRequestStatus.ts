/* eslint-disable */

export type AiRequestStatus = typeof AiRequestStatus[keyof typeof AiRequestStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AiRequestStatus = {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;
