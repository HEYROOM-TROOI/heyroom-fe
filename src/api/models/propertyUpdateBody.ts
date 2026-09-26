/* eslint-disable */
import type { PropertyType } from './propertyType';
import type { PropertyStatus } from './propertyStatus';

export interface PropertyUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  name?: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  code?: string;
  property_type?: PropertyType;
  /**
   * @minLength 1
   * @maxLength 500
   */
  address_line?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  city?: string;
  /**
   * @maxLength 100
   * @nullable
   */
  district?: string | null;
  /**
   * @maxLength 100
   * @nullable
   */
  ward?: string | null;
  /**
   * @minimum -90
   * @maximum 90
   * @nullable
   */
  latitude?: number | null;
  /**
   * @minimum -180
   * @maximum 180
   * @nullable
   */
  longitude?: number | null;
  status?: PropertyStatus;
}
