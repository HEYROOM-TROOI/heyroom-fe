/* eslint-disable */

export type StatusConflictType = typeof StatusConflictType[keyof typeof StatusConflictType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const StatusConflictType = {
  MAINTENANCE_WITH_OCCUPANCY: 'MAINTENANCE_WITH_OCCUPANCY',
  MARKED_OCCUPIED_BUT_EMPTY: 'MARKED_OCCUPIED_BUT_EMPTY',
  OCCUPIED_NOT_MARKED: 'OCCUPIED_NOT_MARKED',
} as const;
