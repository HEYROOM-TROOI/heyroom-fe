/* eslint-disable */
import type { SchemaMigrationListData } from './schemaMigrationListData';
import type { Error } from './error';

export interface SchemaMigrationListResponse {
  success: boolean;
  data?: SchemaMigrationListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
