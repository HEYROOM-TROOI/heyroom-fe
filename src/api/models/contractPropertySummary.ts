/* eslint-disable */

/**
 * @nullable
 */
export type ContractPropertySummary = {
  id: string;
  name: string;
  property_type: string;
  address_line: string;
  city: string;
  /** @nullable */
  district: string | null;
  /** @nullable */
  ward: string | null;
} | null;
