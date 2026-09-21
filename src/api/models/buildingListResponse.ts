/* eslint-disable */
import type { BuildingListData } from './buildingListData';
import type { Error } from './error';

export interface BuildingListResponse {
  success: boolean;
  data?: BuildingListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
