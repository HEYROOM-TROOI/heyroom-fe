/* eslint-disable */
import type { StatusConflictRowDerivedState } from './statusConflictRowDerivedState';
import type { StatusConflictType } from './statusConflictType';

export interface StatusConflictRow {
  room_id: string;
  room_name: string;
  property_id: string;
  property_name: string;
  /** @nullable */
  building_name: string | null;
  /** rooms.status projection as stored */
  room_status: string;
  derived_state: StatusConflictRowDerivedState;
  has_active_contract: boolean;
  has_open_stay: boolean;
  conflict_type: StatusConflictType;
}
