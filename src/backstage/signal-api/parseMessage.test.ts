import { describe, expect, it } from 'vitest';
import { parseMessage } from './parseMessage';

describe('parseMessage', () => {
  it('reads a JSON object', () => {
    expect(parseMessage('{"component":"shop-api","status":"passed"}')).toEqual({
      message: { component: 'shop-api', status: 'passed' },
    });
    expect(parseMessage(' {} ')).toEqual({ message: {} });
  });

  it('reports text that is not JSON', () => {
    expect(parseMessage('passed')).toEqual({ error: 'The message is not JSON.' });
    expect(parseMessage('')).toEqual({ error: 'The message is not JSON.' });
  });

  it('takes objects only', () => {
    for (const text of ['"passed"', '12', 'null', '[{"status":"passed"}]']) {
      expect(parseMessage(text)).toEqual({
        error: 'The message must be a JSON object, like {"status":"passed"}.',
      });
    }
  });
});
