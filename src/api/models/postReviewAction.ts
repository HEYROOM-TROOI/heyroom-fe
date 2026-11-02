/* eslint-disable */

export type PostReviewAction = typeof PostReviewAction[keyof typeof PostReviewAction];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostReviewAction = {
  approve: 'approve',
  request_changes: 'request_changes',
  reject: 'reject',
} as const;
