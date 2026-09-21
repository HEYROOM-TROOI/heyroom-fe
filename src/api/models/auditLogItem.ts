/* eslint-disable */
import type { AuditLogItemSeverity } from './auditLogItemSeverity';
import type { AuditLogItemPayload } from './auditLogItemPayload';

export interface AuditLogItem {
  id: string;
  /** @nullable */
  outbox_event_id: string | null;
  request_id: string;
  trace_id: string;
  /** @nullable */
  session_id: string | null;
  /** @nullable */
  tenant_id: string | null;
  /** @nullable */
  actor_id: string | null;
  /** @nullable */
  actor_name: string | null;
  /** @nullable */
  actor_email: string | null;
  /** @nullable */
  actor_role: string | null;
  action: string;
  module: string;
  /** @nullable */
  entity_id: string | null;
  /** @nullable */
  entity_type: string | null;
  /** @nullable */
  batch_id: string | null;
  /** @nullable */
  description: string | null;
  severity: AuditLogItemSeverity;
  /** @nullable */
  ip_address: string | null;
  /** @nullable */
  user_agent: string | null;
  /** @nullable */
  payload: AuditLogItemPayload;
  /** @nullable */
  payload_size: number | null;
  /** @nullable */
  success: boolean | null;
  /** @nullable */
  failure_reason: string | null;
  event_version: number;
  created_at: string;
}
