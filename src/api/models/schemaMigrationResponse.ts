/* eslint-disable */
import type { SchemaMigrationResponseData } from './schemaMigrationResponseData';
import type { Error } from './error';

export interface SchemaMigrationResponse {
  success: boolean;
  data?: SchemaMigrationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
