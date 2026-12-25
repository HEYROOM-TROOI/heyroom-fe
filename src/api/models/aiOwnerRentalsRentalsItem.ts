/* eslint-disable */
import type { AiOwnerRentalsRentalsItemWants } from './aiOwnerRentalsRentalsItemWants';
import type { AiOwnerRentalsRentalsItemStep } from './aiOwnerRentalsRentalsItemStep';

export type AiOwnerRentalsRentalsItem = {
  id: string;
  title: string;
  wants: AiOwnerRentalsRentalsItemWants;
  step: AiOwnerRentalsRentalsItemStep;
  your_turn: boolean;
  sent_at: string;
};
