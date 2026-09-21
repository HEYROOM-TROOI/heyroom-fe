/* eslint-disable */

export type ResidenceRecordDashboardItemsItemStatus = typeof ResidenceRecordDashboardItemsItemStatus[keyof typeof ResidenceRecordDashboardItemsItemStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidenceRecordDashboardItemsItemStatus = {
  not_registered: 'not_registered',
  in_progress: 'in_progress',
  returned: 'returned',
  registered: 'registered',
  expiring_soon: 'expiring_soon',
  expired: 'expired',
  pending_deletion: 'pending_deletion',
  deleted: 'deleted',
} as const;
