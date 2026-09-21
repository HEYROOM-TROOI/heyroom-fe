/* eslint-disable */

export type RemoveResidentBedsBody = {
  /** @minItems 1 */
  bed_ids: string[];
  move_out_at?: string;
  move_out_reason?: string;
  move_out_notes?: string;
};
