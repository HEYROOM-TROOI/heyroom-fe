/* eslint-disable */
import type { BuildingDeleteResponseErrorsItem } from './buildingDeleteResponseErrorsItem';

export interface BuildingDeleteResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: BuildingDeleteResponseErrorsItem[] | null;
}
