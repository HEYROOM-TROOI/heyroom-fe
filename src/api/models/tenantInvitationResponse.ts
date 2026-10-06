/* eslint-disable */
import type { TenantInvitationResponseData } from './tenantInvitationResponseData';
import type { Error } from './error';

export interface TenantInvitationResponse {
  success: boolean;
  data?: TenantInvitationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
