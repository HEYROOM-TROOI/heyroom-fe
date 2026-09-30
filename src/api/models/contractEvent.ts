/* eslint-disable */
import type { ContractEventFromStatus } from './contractEventFromStatus';
import type { ContractEventToStatus } from './contractEventToStatus';
import type { ContractEventEventData } from './contractEventEventData';

export interface ContractEvent {
  id: string;
  contract_id: string;
  actor_id: string;
  event_type: string;
  from_status: ContractEventFromStatus;
  to_status: ContractEventToStatus;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  contract_version: number;
  event_data: ContractEventEventData;
  request_id: string;
  trace_id: string;
  created_at: string;
}
