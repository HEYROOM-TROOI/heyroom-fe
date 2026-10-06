/* eslint-disable */
import type { TenantInvitationAcceptResponseDataStatus } from './tenantInvitationAcceptResponseDataStatus';

/**
 * @nullable
 */
export type TenantInvitationAcceptResponseData = {
  resident_id: string;
  property_id: string;
  room_id: string;
  status: TenantInvitationAcceptResponseDataStatus;
} | null;
