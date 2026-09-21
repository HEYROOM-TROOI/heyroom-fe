/* eslint-disable */
import type { Error } from './error';

export type RestoreApartment200 = {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
