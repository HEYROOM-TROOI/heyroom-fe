/* eslint-disable */
import type { BuildingResponseData } from './buildingResponseData';
import type { Error } from './error';

export interface BuildingResponse {
  success: boolean;
  data?: BuildingResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
