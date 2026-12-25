/* eslint-disable */

export type AiToolName = typeof AiToolName[keyof typeof AiToolName];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AiToolName = {
  search_public_listings: 'search_public_listings',
  get_renting_context: 'get_renting_context',
  get_my_home: 'get_my_home',
  get_my_business: 'get_my_business',
  show_guide: 'show_guide',
} as const;
