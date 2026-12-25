/* eslint-disable */
import type { TechnicianTeam } from './technicianTeam';

export interface TechnicianCreateBody {
  /**
   * @minLength 2
   * @maxLength 150
   */
  name: string;
  /** @pattern ^\+?[0-9][0-9 .-]{7,18}$ */
  phone: string;
  /**
   * @maxLength 100
   * @nullable
   */
  specialty?: string | null;
  /**
   * @maxLength 1000
   * @nullable
   */
  notes?: string | null;
  team?: TechnicianTeam;
}
