/* eslint-disable */

export type ResidenceRecordStatusBodyStatus = typeof ResidenceRecordStatusBodyStatus[keyof typeof ResidenceRecordStatusBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidenceRecordStatusBodyStatus = {
  not_registered: 'not_registered',
  in_progress: 'in_progress',
  returned: 'returned',
  registered: 'registered',
  expiring_soon: 'expiring_soon',
  expired: 'expired',
  pending_deletion: 'pending_deletion',
  deleted: 'deleted',
} as const;
