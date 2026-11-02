/* eslint-disable */

export type PostModerationStatus = typeof PostModerationStatus[keyof typeof PostModerationStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostModerationStatus = {
  DRAFT: 'DRAFT',
  PENDING_REVIEW: 'PENDING_REVIEW',
  CHANGES_REQUESTED: 'CHANGES_REQUESTED',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
  REJECTED: 'REJECTED',
} as const;
