/* eslint-disable */

/**
 * @nullable
 */
export type ScopeType = typeof ScopeType[keyof typeof ScopeType] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ScopeType = {
  PROPERTY: 'PROPERTY',
  BUILDING: 'BUILDING',
} as const;
