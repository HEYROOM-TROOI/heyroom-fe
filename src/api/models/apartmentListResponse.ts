/* eslint-disable */
import type { ApartmentListData } from './apartmentListData';
import type { Error } from './error';

export interface ApartmentListResponse {
  success: boolean;
  data?: ApartmentListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
