import type { JsonObject } from '@backstage/types';

export type ParsedMessage = { message: JsonObject } | { error: string };

/**
 * Reads the message that the reader of the post enters. A signal is a JSON object: the
 * signals backend sends it as text over a WebSocket, and the type of the API is `JsonObject`.
 */
export function parseMessage(text: string): ParsedMessage {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { error: 'The message is not JSON.' };
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { error: 'The message must be a JSON object, like {"status":"passed"}.' };
  }
  return { message: value as JsonObject };
}
