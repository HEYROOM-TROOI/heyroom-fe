/* eslint-disable */

export type ResidentResidenceRecordSummaryStatus = typeof ResidentResidenceRecordSummaryStatus[keyof typeof ResidentResidenceRecordSummaryStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentResidenceRecordSummaryStatus = {
  not_registered: 'not_registered',
  in_progress: 'in_progress',
  returned: 'returned',
  registered: 'registered',
  expiring_soon: 'expiring_soon',
  expired: 'expired',
  pending_deletion: 'pending_deletion',
  deleted: 'deleted',
} as const;
