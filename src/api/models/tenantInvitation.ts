/* eslint-disable */
import type { TenantInvitationDeliveryStatus } from './tenantInvitationDeliveryStatus';

export interface TenantInvitation {
  id: string;
  resident_id: string;
  property_id: string;
  room_id: string;
  recipient_email: string;
  expires_at: string;
  /** @nullable */
  accepted_at: string | null;
  delivery_status: TenantInvitationDeliveryStatus;
  dev_url?: string;
}
