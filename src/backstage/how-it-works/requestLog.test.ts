import { describe, expect, it, vi } from 'vitest';
import { groupRequests, QUIET_MS, RequestLog } from './requestLog';

class Client {
  private readonly answers = new Map([['shop', 'Shop']]);

  async getTitle(name: string) {
    return this.answers.get(name);
  }

  async save(_name: string, _title: string) {
    return true;
  }

  localOnly() {
    return 'no request';
  }
}

describe('RequestLog', () => {
  it('records the calls of the methods that have a route', async () => {
    const log = new RequestLog();
    const client = log.logged('titles', new Client(), {
      getTitle: (name) => `GET /titles/${name}`,
      save: () => 'POST /titles',
    });

    // The client still works, with its own `this`.
    expect(await client.getTitle('shop')).toBe('Shop');
    expect(await client.save('shop', 'The shop')).toBe(true);
    expect(client.localOnly()).toBe('no request');

    expect(log.getEntries()).toEqual([
      { plugin: 'titles', method: 'GET', path: '/titles/shop' },
      { plugin: 'titles', method: 'POST', path: '/titles' },
    ]);
  });

  it('tells its listeners once, when the requests have stopped for a moment', () => {
    vi.useFakeTimers();
    try {
      const log = new RequestLog();
      const listener = vi.fn();
      const unsubscribe = log.subscribe(listener);
      const before = log.getEntries();

      log.record({ plugin: 'titles', method: 'GET', path: '/titles' });
      vi.advanceTimersByTime(QUIET_MS - 1);
      log.record({ plugin: 'titles', method: 'GET', path: '/titles' });
      vi.advanceTimersByTime(QUIET_MS - 1);
      // The entries are there at once, the listener waits.
      expect(log.getEntries()).toHaveLength(2);
      expect(log.getEntries()).not.toBe(before);
      expect(listener).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(listener).toHaveBeenCalledTimes(1);

      log.clear();
      vi.advanceTimersByTime(QUIET_MS);
      expect(listener).toHaveBeenCalledTimes(2);
      expect(log.getEntries()).toEqual([]);

      unsubscribe();
      log.record({ plugin: 'titles', method: 'GET', path: '/titles' });
      vi.advanceTimersByTime(QUIET_MS);
      expect(listener).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('gives out the same function for a method every time', () => {
    const client = new RequestLog().logged('titles', new Client(), {
      getTitle: (name) => `GET /titles/${name}`,
    });

    expect(client.getTitle).toBe(client.getTitle);
  });
});

describe('groupRequests', () => {
  it('counts equal requests that follow each other', () => {
    const get = { plugin: 'catalog', method: 'GET' as const, path: '/entities' };
    const post = { plugin: 'catalog', method: 'POST' as const, path: '/entities' };

    expect(groupRequests([get, get, post, get])).toEqual([
      { ...get, count: 2 },
      { ...post, count: 1 },
      { ...get, count: 1 },
    ]);
    expect(groupRequests([])).toEqual([]);
  });
});
