/* eslint-disable */
import type { TenantInvitationAcceptResponseData } from './tenantInvitationAcceptResponseData';
import type { Error } from './error';

export interface TenantInvitationAcceptResponse {
  success: boolean;
  /** @nullable */
  data?: TenantInvitationAcceptResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
