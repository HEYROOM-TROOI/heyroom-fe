/* eslint-disable */
import type { DeleteSchemaMigration200Data } from './deleteSchemaMigration200Data';
import type { Error } from './error';

export type DeleteSchemaMigration200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteSchemaMigration200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
