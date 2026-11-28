/* eslint-disable */
import type { AiMessageRole } from './aiMessageRole';

export interface AiMessage {
  id: string;
  role: AiMessageRole;
  content: string;
  created_at: string;
}
