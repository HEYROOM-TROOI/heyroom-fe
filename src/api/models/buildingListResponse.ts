/* eslint-disable */
import type { BuildingListResponseData } from './buildingListResponseData';
import type { Error } from './error';

export interface BuildingListResponse {
  success: boolean;
  /** @nullable */
  data?: BuildingListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
