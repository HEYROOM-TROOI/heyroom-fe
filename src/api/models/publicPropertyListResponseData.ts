/* eslint-disable */
import type { PublicPropertyListing } from './publicPropertyListing';

/**
 * @nullable
 */
export type PublicPropertyListResponseData = {
  count: number;
  rows: PublicPropertyListing[];
  page: number;
  pageSize: number;
} | null;
