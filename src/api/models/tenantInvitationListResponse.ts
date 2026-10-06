/* eslint-disable */
import type { TenantInvitation } from './tenantInvitation';
import type { Error } from './error';

export interface TenantInvitationListResponse {
  success: boolean;
  /** @nullable */
  data?: TenantInvitation[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
