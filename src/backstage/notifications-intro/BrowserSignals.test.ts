import { describe, expect, it, vi } from 'vitest';
import { BrowserSignals } from './BrowserSignals';

describe('BrowserSignals', () => {
  it('gives a message to the subscribers of its channel', () => {
    const signals = new BrowserSignals();
    const builds = vi.fn();
    const other = vi.fn();
    signals.subscribe('builds', builds);
    signals.subscribe('notifications', other);

    expect(signals.publish('builds', { status: 'passed' })).toBe(1);

    expect(builds).toHaveBeenCalledWith({ status: 'passed' });
    expect(other).not.toHaveBeenCalled();
  });

  it('gives every subscriber a copy of the message', () => {
    const signals = new BrowserSignals();
    const message = { status: 'passed' };
    const received: object[] = [];
    signals.subscribe('builds', (copy) => received.push(copy));
    signals.subscribe('builds', (copy) => received.push(copy));

    signals.publish('builds', message);

    expect(received).toEqual([message, message]);
    expect(received[0]).not.toBe(message);
    expect(received[0]).not.toBe(received[1]);
  });

  it('stops after unsubscribe, and has nobody for a channel without subscribers', () => {
    const signals = new BrowserSignals();
    const builds = vi.fn();
    const { unsubscribe } = signals.subscribe('builds', builds);

    unsubscribe();

    expect(signals.publish('builds', {})).toBe(0);
    expect(signals.publish('never-used', {})).toBe(0);
    expect(builds).not.toHaveBeenCalled();
  });
});
