/* eslint-disable */
import type { EntityChangeItem } from './entityChangeItem';

/**
 * @nullable
 */
export type EntityChangeHistoryData = {
  count: number;
  rows: EntityChangeItem[];
} | null;
