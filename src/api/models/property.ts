/* eslint-disable */
import type { PropertyType } from './propertyType';
import type { PropertyStatus } from './propertyStatus';

export interface Property {
  id: string;
  /** @nullable */
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  owner_id: string;
  name: string;
  code: string;
  property_type: PropertyType;
  address_line: string;
  city: string;
  /** @nullable */
  district: string | null;
  /** @nullable */
  ward: string | null;
  /** @nullable */
  latitude: number | null;
  /** @nullable */
  longitude: number | null;
  status: PropertyStatus;
}
