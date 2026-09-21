/* eslint-disable */
import type { SchemaMigration } from './schemaMigration';

/**
 * @nullable
 */
export type SchemaMigrationListData = {
  count: number;
  rows: SchemaMigration[];
  page: number;
  pageSize: number;
} | null;
