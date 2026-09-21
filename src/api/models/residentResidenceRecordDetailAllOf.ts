/* eslint-disable */
import type { ResidentResidenceRecordDetailAllOfFilesItem } from './residentResidenceRecordDetailAllOfFilesItem';

/**
 * @nullable
 */
export type ResidentResidenceRecordDetailAllOf = {
  /** @nullable */
  processing_started_by: string | null;
  /** @nullable */
  submitted_by: string | null;
  files: ResidentResidenceRecordDetailAllOfFilesItem[];
} | null;
