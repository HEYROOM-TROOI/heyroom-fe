/* eslint-disable */

export type TenantInvitationDeliveryStatus = typeof TenantInvitationDeliveryStatus[keyof typeof TenantInvitationDeliveryStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const TenantInvitationDeliveryStatus = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  LOCAL: 'LOCAL',
  FAILED: 'FAILED',
} as const;
