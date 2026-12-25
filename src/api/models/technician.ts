/* eslint-disable */
import type { TechnicianJobsItem } from './technicianJobsItem';

export interface Technician {
  id: string;
  name: string;
  phone: string;
  /** @nullable */
  specialty: string | null;
  /** @nullable */
  notes: string | null;
  active_issue_count: number;
  jobs: TechnicianJobsItem[];
}
