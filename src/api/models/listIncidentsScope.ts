/* eslint-disable */

export type ListIncidentsScope = typeof ListIncidentsScope[keyof typeof ListIncidentsScope];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ListIncidentsScope = {
  managed: 'managed',
  reported: 'reported',
} as const;
