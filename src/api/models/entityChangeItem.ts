/* eslint-disable */
import type { EntityChangeItemBefore } from './entityChangeItemBefore';
import type { EntityChangeItemAfter } from './entityChangeItemAfter';

export interface EntityChangeItem {
  id: string;
  entity_type: string;
  entity_id: string;
  change_type: string;
  /** @nullable */
  actor_id: string | null;
  /** @nullable */
  actor_name: string | null;
  /** @nullable */
  actor_email: string | null;
  /** @nullable */
  before: EntityChangeItemBefore;
  /** @nullable */
  after: EntityChangeItemAfter;
  changed_fields: string[];
  /** @nullable */
  reason: string | null;
  created_at: string;
}
