/* eslint-disable */
import type { ResidentResidenceRecordSummaryStatus } from './residentResidenceRecordSummaryStatus';

/**
 * @nullable
 */
export type ResidentResidenceRecordSummary = {
  id: string;
  status: ResidentResidenceRecordSummaryStatus;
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
} | null;
