import { describe, expect, it, vi } from 'vitest';
import { createMemoryAppHistory } from './createMemoryAppHistory';

describe('createMemoryAppHistory', () => {
  it('starts at the root path', () => {
    const history = createMemoryAppHistory();

    expect(history.getSnapshot().location).toEqual({
      pathname: '/',
      search: '',
      hash: '',
      state: undefined,
    });
    expect(history.getSnapshot().length).toBe(1);
  });

  it('starts at the given path', () => {
    const history = createMemoryAppHistory('/todos?filter=done#first');

    expect(history.getSnapshot().location).toMatchObject({
      pathname: '/todos',
      search: '?filter=done',
      hash: '#first',
    });
  });

  it('pushes a new entry and notifies the subscribers', () => {
    const history = createMemoryAppHistory();
    const listener = vi.fn();
    history.subscribe(listener);

    history.navigate('/about?tab=team', { state: { from: 'test' } });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(history.getSnapshot()).toMatchObject({
      action: 'PUSH',
      length: 2,
      entry: { index: 1 },
      location: { pathname: '/about', search: '?tab=team', hash: '', state: { from: 'test' } },
    });
  });

  it('replaces the current entry', () => {
    const history = createMemoryAppHistory();
    const { key } = history.getSnapshot().entry!;

    history.navigate('/about', { replace: true });

    expect(history.getSnapshot()).toMatchObject({
      action: 'REPLACE',
      length: 1,
      entry: { key, index: 0 },
      location: { pathname: '/about' },
    });
  });

  it('goes back and forward', () => {
    const history = createMemoryAppHistory();
    history.navigate('/a');
    history.navigate('/b');

    history.navigate(-2);
    expect(history.getSnapshot()).toMatchObject({ action: 'POP', location: { pathname: '/' } });

    history.navigate(1);
    expect(history.getSnapshot().location.pathname).toBe('/a');

    // A push drops the entries after the current one.
    history.navigate('/c');
    expect(history.getSnapshot().length).toBe(3);
    history.navigate(5);
    expect(history.getSnapshot().location.pathname).toBe('/c');
  });

  it('returns the same snapshot until the next navigation', () => {
    const history = createMemoryAppHistory();
    const snapshot = history.getSnapshot();

    history.navigate(-1);
    expect(history.getSnapshot()).toBe(snapshot);

    history.navigate('/a');
    expect(history.getSnapshot()).not.toBe(snapshot);
  });

  it('keeps only the current path for empty, query-only and hash-only targets', () => {
    const history = createMemoryAppHistory('/todos');

    history.navigate('?filter=done');
    expect(history.getSnapshot().location).toMatchObject({
      pathname: '/todos',
      search: '?filter=done',
    });

    history.navigate('#first');
    expect(history.getSnapshot().location).toMatchObject({
      pathname: '/todos',
      search: '',
      hash: '#first',
    });

    history.navigate('');
    expect(history.getSnapshot().location).toMatchObject({
      pathname: '/todos',
      search: '',
      hash: '',
    });
  });

  it('rejects relative targets', () => {
    const history = createMemoryAppHistory();

    expect(() => history.navigate('about')).toThrow(/Relative navigation target 'about'/);
    expect(() => history.createHref('../about')).toThrow(/Relative navigation target/);
  });

  it('stops notifying after unsubscribe', () => {
    const history = createMemoryAppHistory();
    const listener = vi.fn();
    const unsubscribe = history.subscribe(listener);

    unsubscribe();
    history.navigate('/a');

    expect(listener).not.toHaveBeenCalled();
  });

  it('creates hrefs without a base path', () => {
    const history = createMemoryAppHistory('/todos');

    expect(history.createHref('/')).toBe('/');
    expect(history.createHref('/about?tab=team#top')).toBe('/about?tab=team#top');
    expect(history.createHref('?filter=done')).toBe('/todos?filter=done');
  });

  it('passes external hrefs through, but no executable ones', () => {
    const history = createMemoryAppHistory();

    expect(history.createHref('https://backstage.io/docs')).toBe('https://backstage.io/docs');
    expect(history.createHref('mailto:someone@example.com')).toBe('mailto:someone@example.com');
    expect(history.createHref('javascript:alert(1)')).toBe('about:blank');
  });
});
