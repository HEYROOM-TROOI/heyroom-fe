/* eslint-disable */

/**
 * @nullable
 */
export type PostRevisionDecision = typeof PostRevisionDecision[keyof typeof PostRevisionDecision] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostRevisionDecision = {
  APPROVED: 'APPROVED',
  REQUEST_CHANGES: 'REQUEST_CHANGES',
  REJECTED: 'REJECTED',
} as const;
