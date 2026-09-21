/* eslint-disable */
import type { DeadLetterItemOriginalPayload } from './deadLetterItemOriginalPayload';
import type { DeadLetterItemInvestigationStatus } from './deadLetterItemInvestigationStatus';

export interface DeadLetterItem {
  id: string;
  original_event_id: string;
  event_type: string;
  original_payload: DeadLetterItemOriginalPayload;
  error_message: string;
  /** @nullable */
  error_stack: string | null;
  failed_at: string;
  replayed: boolean;
  /** @nullable */
  replayed_at: string | null;
  replay_count: number;
  investigation_status: DeadLetterItemInvestigationStatus;
  /** @nullable */
  resolution_notes: string | null;
  created_at: string;
}
