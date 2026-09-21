/* eslint-disable */

/**
 * Contract status (Trạng thái hợp đồng): draft, active, expired, cancelled, terminated, pending (default: draft)
 */
export type ContractCreateBodyStatus = typeof ContractCreateBodyStatus[keyof typeof ContractCreateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractCreateBodyStatus = {
  draft: 'draft',
  active: 'active',
  expired: 'expired',
  cancelled: 'cancelled',
  terminated: 'terminated',
  pending: 'pending',
} as const;
