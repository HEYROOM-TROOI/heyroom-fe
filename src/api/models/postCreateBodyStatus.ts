/* eslint-disable */

export type PostCreateBodyStatus = typeof PostCreateBodyStatus[keyof typeof PostCreateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostCreateBodyStatus = {
  draft: 'draft',
  published: 'published',
  archived: 'archived',
} as const;
