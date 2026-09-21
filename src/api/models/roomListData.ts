/* eslint-disable */
import type { Room } from './room';

/**
 * @nullable
 */
export type RoomListData = {
  count: number;
  rows: Room[];
  page: number;
  pageSize: number;
} | null;
