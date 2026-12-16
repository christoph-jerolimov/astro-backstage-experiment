import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { createNavigationLog } from './navigationLog';

describe('createNavigationLog', () => {
  it('starts with the current location and adds a line for every navigation', () => {
    // An app history that keeps its entries in memory, with the calls of `navigate`.
    const appHistoryApi = mockApis.appHistory({ initialLocation: '/rooms?floor=2' });
    const log = createNavigationLog(appHistoryApi);
    const listener = vi.fn();
    log.subscribe(listener);

    expect(log.getLines()).toEqual(['START /rooms?floor=2']);

    appHistoryApi.navigate('/');
    appHistoryApi.navigate('#map', { replace: true });
    // A target without a path keeps the current path.
    appHistoryApi.navigate('?floor=3');

    expect(log.getLines()).toEqual([
      'START /rooms?floor=2',
      'PUSH /',
      'REPLACE /#map',
      'PUSH /?floor=3',
    ]);
    expect(listener).toHaveBeenCalledTimes(3);
    expect(appHistoryApi.navigateCalls).toEqual([
      { to: '/', options: undefined },
      { to: '#map', options: { replace: true } },
      { to: '?floor=3', options: undefined },
    ]);
  });

  it('rejects a relative path', () => {
    const appHistoryApi = mockApis.appHistory();
    expect(() => appHistoryApi.navigate('rooms')).toThrow();
  });
});
