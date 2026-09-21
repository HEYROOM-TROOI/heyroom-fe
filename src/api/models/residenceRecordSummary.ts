/* eslint-disable */
import type { ResidenceRecordSummaryStatus } from './residenceRecordSummaryStatus';

export interface ResidenceRecordSummary {
  id: string;
  resident_id: string;
  status: ResidenceRecordSummaryStatus;
  /** @nullable */
  record_code: string | null;
  /** @nullable */
  registration_date: string | null;
  /** @nullable */
  expiration_date: string | null;
  /** @nullable */
  processor: string | null;
  /** @nullable */
  note: string | null;
  /** @nullable */
  processing_started_at: string | null;
  /** @nullable */
  submitted_at: string | null;
}
