/* eslint-disable */
import type { ResidentResidenceRecordSummaryStatus } from './residentResidenceRecordSummaryStatus';

export interface ResidentResidenceRecordSummary {
  id: string;
  resident_id: string;
  status: ResidentResidenceRecordSummaryStatus;
  /** @nullable */
  processing_note: string | null;
  /** @nullable */
  residence_start_date: string | null;
  /** @nullable */
  residence_end_date: string | null;
  file_ids: string[];
}
