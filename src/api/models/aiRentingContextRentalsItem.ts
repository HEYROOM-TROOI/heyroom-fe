/* eslint-disable */
import type { AiRentingContextRentalsItemStep } from './aiRentingContextRentalsItemStep';
import type { AiGuideId } from './aiGuideId';

export type AiRentingContextRentalsItem = {
  id: string;
  title: string;
  step: AiRentingContextRentalsItemStep;
  your_turn: boolean;
  contract_id: string;
  guide: AiGuideId;
};
