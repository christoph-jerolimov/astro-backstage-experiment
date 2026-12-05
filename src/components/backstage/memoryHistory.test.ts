import { describe, expect, it, vi } from 'vitest';
import { createMemoryAppHistory } from './memoryHistory';

const location = (history: ReturnType<typeof createMemoryAppHistory>) => {
  const { pathname, search, hash } = history.getSnapshot().location;
  return `${pathname}${search}${hash}`;
};

describe('createMemoryAppHistory', () => {
  it('starts at the root by default', () => {
    expect(location(createMemoryAppHistory())).toBe('/');
  });

  it('starts at the initial path', () => {
    expect(location(createMemoryAppHistory('/components?kind=api#top'))).toBe(
      '/components?kind=api#top',
    );
  });

  it('pushes new entries and notifies subscribers', () => {
    const history = createMemoryAppHistory();
    const listener = vi.fn();
    history.subscribe(listener);

    history.navigate('/components', { state: { from: 'home' } });

    expect(location(history)).toBe('/components');
    expect(history.getSnapshot()).toMatchObject({
      action: 'PUSH',
      length: 2,
      entry: { index: 1 },
      location: { state: { from: 'home' } },
    });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('replaces the current entry', () => {
    const history = createMemoryAppHistory();
    const { key } = history.getSnapshot().entry!;

    history.navigate('/components', { replace: true });

    expect(location(history)).toBe('/components');
    expect(history.getSnapshot()).toMatchObject({
      action: 'REPLACE',
      length: 1,
      entry: { key, index: 0 },
    });
  });

  it('goes back and forward', () => {
    const history = createMemoryAppHistory();
    history.navigate('/a');
    history.navigate('/b');

    history.navigate(-2);
    expect(location(history)).toBe('/');
    expect(history.getSnapshot().action).toBe('POP');

    history.navigate(1);
    expect(location(history)).toBe('/a');

    history.navigate(10);
    expect(location(history)).toBe('/b');
  });

  it('drops forward entries on a new navigation', () => {
    const history = createMemoryAppHistory();
    history.navigate('/a');
    history.navigate(-1);
    history.navigate('/b');

    expect(history.getSnapshot().length).toBe(2);
    history.navigate(1);
    expect(location(history)).toBe('/b');
  });

  it('keeps the current pathname for query-only, hash-only and empty targets', () => {
    const history = createMemoryAppHistory('/components');

    history.navigate('?kind=api');
    expect(location(history)).toBe('/components?kind=api');

    history.navigate('#top');
    expect(location(history)).toBe('/components#top');

    history.navigate('');
    expect(location(history)).toBe('/components');
  });

  it('stops notifying after unsubscribe', () => {
    const history = createMemoryAppHistory();
    const listener = vi.fn();
    const unsubscribe = history.subscribe(listener);

    unsubscribe();
    history.navigate('/components');

    expect(listener).not.toHaveBeenCalled();
  });

  it('creates hrefs without touching the history', () => {
    const history = createMemoryAppHistory('/components');

    expect(history.createHref('/')).toBe('/');
    expect(history.createHref('?kind=api')).toBe('/components?kind=api');
    expect(history.createHref('https://backstage.io/docs')).toBe('https://backstage.io/docs');
    expect(location(history)).toBe('/components');
  });

  it('opens external targets in a new window', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const history = createMemoryAppHistory();

    history.navigate('https://backstage.io');

    expect(open).toHaveBeenCalledWith('https://backstage.io', '_blank', 'noopener');
    expect(location(history)).toBe('/');
    open.mockRestore();
  });

  it('keeps separate histories independent', () => {
    const first = createMemoryAppHistory();
    const second = createMemoryAppHistory();

    first.navigate('/components');

    expect(location(first)).toBe('/components');
    expect(location(second)).toBe('/');
  });
});
