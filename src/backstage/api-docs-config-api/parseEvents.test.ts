import { describe, expect, it } from 'vitest';
import { parseEvents } from './parseEvents';

describe('parseEvents', () => {
  it('reads an event from every line with a name', () => {
    const definition = [
      '# Events of the shop',
      'order.created: A customer placed an order.',
      '',
      '  order.paid:   Paid at 10:30.  ',
      'order.lost',
    ].join('\n');

    expect(parseEvents(definition)).toEqual([
      { name: 'order.created', description: 'A customer placed an order.' },
      // Only the first colon ends the name.
      { name: 'order.paid', description: 'Paid at 10:30.' },
      { name: 'order.lost', description: '' },
    ]);
    expect(parseEvents('')).toEqual([]);
  });
});
