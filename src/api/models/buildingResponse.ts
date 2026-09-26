/* eslint-disable */
import type { BuildingResponseData } from './buildingResponseData';
import type { BuildingResponseErrorsItem } from './buildingResponseErrorsItem';

export interface BuildingResponse {
  success: boolean;
  data?: BuildingResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: BuildingResponseErrorsItem[] | null;
}
