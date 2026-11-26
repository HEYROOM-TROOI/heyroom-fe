/* eslint-disable */

export interface AiChatMessageBody {
  client_request_id: string;
  conversation_id: string;
  /**
   * @minLength 1
   * @maxLength 2000
   */
  message: string;
}
