/* eslint-disable */
import type { AiMessage } from './aiMessage';
import type { AiHistoryMessageAllOf } from './aiHistoryMessageAllOf';

export type AiHistoryMessage = AiMessage & AiHistoryMessageAllOf;
