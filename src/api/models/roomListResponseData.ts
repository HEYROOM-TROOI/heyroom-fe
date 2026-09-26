/* eslint-disable */
import type { Room } from './room';

/**
 * @nullable
 */
export type RoomListResponseData = {
  count: number;
  rows: Room[];
  page: number;
  pageSize: number;
} | null;
