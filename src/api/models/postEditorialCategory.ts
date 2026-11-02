/* eslint-disable */

export type PostEditorialCategory = typeof PostEditorialCategory[keyof typeof PostEditorialCategory];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostEditorialCategory = {
  NEWS: 'NEWS',
  RENTAL_SKILL: 'RENTAL_SKILL',
  EXPERIENCE: 'EXPERIENCE',
} as const;
