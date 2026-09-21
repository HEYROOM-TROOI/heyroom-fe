/* eslint-disable */

export type PostUpdateBodyStatus = typeof PostUpdateBodyStatus[keyof typeof PostUpdateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostUpdateBodyStatus = {
  draft: 'draft',
  published: 'published',
  archived: 'archived',
} as const;
