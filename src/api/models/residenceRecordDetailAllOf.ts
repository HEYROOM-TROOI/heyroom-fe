/* eslint-disable */
import type { ResidenceRecordDetailAllOfFilesItem } from './residenceRecordDetailAllOfFilesItem';

/**
 * @nullable
 */
export type ResidenceRecordDetailAllOf = {
  /** @nullable */
  processing_started_by: string | null;
  /** @nullable */
  submitted_by: string | null;
  files: ResidenceRecordDetailAllOfFilesItem[];
} | null;
