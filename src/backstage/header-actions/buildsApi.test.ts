import { describe, expect, it, vi } from 'vitest';
import { createInMemoryBuildsApi } from './buildsApi';

describe('createInMemoryBuildsApi', () => {
  it('starts with succeeded builds, newest first', () => {
    const buildsApi = createInMemoryBuildsApi(2);

    expect(buildsApi.getBuilds()).toEqual([
      { id: 2, status: 'succeeded' },
      { id: 1, status: 'succeeded' },
    ]);
  });

  it('triggers a running build and notifies the subscribers', () => {
    const buildsApi = createInMemoryBuildsApi(1);
    const before = buildsApi.getBuilds();
    const listener = vi.fn();
    buildsApi.subscribe(listener);

    buildsApi.trigger();

    expect(buildsApi.getBuilds()).toEqual([
      { id: 2, status: 'running' },
      { id: 1, status: 'succeeded' },
    ]);
    expect(buildsApi.getBuilds()).not.toBe(before);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('cancels only the running builds', () => {
    const buildsApi = createInMemoryBuildsApi(1);
    buildsApi.trigger();
    buildsApi.trigger();

    buildsApi.cancelRunning();

    expect(buildsApi.getBuilds().map((build) => build.status)).toEqual([
      'cancelled',
      'cancelled',
      'succeeded',
    ]);
  });

  it('keeps the builds and stays quiet when no build is running', () => {
    const buildsApi = createInMemoryBuildsApi(1);
    const before = buildsApi.getBuilds();
    const listener = vi.fn();
    const unsubscribe = buildsApi.subscribe(listener);

    buildsApi.cancelRunning();
    expect(buildsApi.getBuilds()).toBe(before);
    expect(listener).not.toHaveBeenCalled();

    unsubscribe();
    buildsApi.trigger();
    expect(listener).not.toHaveBeenCalled();
  });
});
