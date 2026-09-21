/* eslint-disable */
import type { ApartmentResponseData } from './apartmentResponseData';
import type { Error } from './error';

export interface ApartmentResponse {
  success: boolean;
  data?: ApartmentResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
