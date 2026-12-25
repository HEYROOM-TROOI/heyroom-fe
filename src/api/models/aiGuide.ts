/* eslint-disable */
import type { AiGuideType } from './aiGuideType';
import type { AiGuideId } from './aiGuideId';
import type { AiGuideListing } from './aiGuideListing';

export interface AiGuide {
  type: AiGuideType;
  guide: AiGuideId;
  /** @nullable */
  listing: AiGuideListing;
  rental_id: string;
  contract_id: string;
  bill_id?: string;
  checkout_id?: string;
}
