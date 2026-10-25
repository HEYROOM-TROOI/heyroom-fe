/* eslint-disable */

export type ManagedPropertyListingStatus = typeof ManagedPropertyListingStatus[keyof typeof ManagedPropertyListingStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ManagedPropertyListingStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const;
