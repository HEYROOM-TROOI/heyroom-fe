/* eslint-disable */
import type { DeleteApartment200Data } from './deleteApartment200Data';
import type { Error } from './error';

export type DeleteApartment200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteApartment200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
