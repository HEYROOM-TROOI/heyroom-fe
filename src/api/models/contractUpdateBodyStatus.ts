/* eslint-disable */

/**
 * Contract status (Trạng thái hợp đồng): draft, active, expired, cancelled, terminated, pending
 */
export type ContractUpdateBodyStatus = typeof ContractUpdateBodyStatus[keyof typeof ContractUpdateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractUpdateBodyStatus = {
  draft: 'draft',
  active: 'active',
  expired: 'expired',
  cancelled: 'cancelled',
  terminated: 'terminated',
  pending: 'pending',
} as const;
