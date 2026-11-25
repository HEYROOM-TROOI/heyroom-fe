/* eslint-disable */

/**
 * @nullable
 */
export type MapAddressPlace = {
  ref_id: string;
  display: string;
  address_line: string;
  city: string;
  /** @nullable */
  district: string | null;
  /** @nullable */
  ward: string | null;
  /**
   * @minimum -90
   * @maximum 90
   */
  latitude: number;
  /**
   * @minimum -180
   * @maximum 180
   */
  longitude: number;
} | null;
