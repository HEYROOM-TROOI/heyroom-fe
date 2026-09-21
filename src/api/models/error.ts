/* eslint-disable */
import type { ErrorMessages } from './errorMessages';

export interface Error {
  field: string;
  code: string;
  messages: ErrorMessages;
}
