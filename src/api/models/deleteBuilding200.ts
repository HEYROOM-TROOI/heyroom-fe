/* eslint-disable */
import type { DeleteBuilding200Data } from './deleteBuilding200Data';
import type { Error } from './error';

export type DeleteBuilding200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteBuilding200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
