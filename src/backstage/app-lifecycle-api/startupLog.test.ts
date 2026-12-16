import type { AppLifecycleApi } from '@backstage/frontend-plugin-api';
import { describe, expect, it, vi } from 'vitest';
import { createStartupLog } from './startupLog';

/** A lifecycle like the one of the app: it starts unfinished and is finalized once. */
function createLifecycle(finalized = false) {
  const listeners = new Set<() => void>();
  const api: AppLifecycleApi = {
    isFinalized: () => finalized,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const finalize = () => {
    finalized = true;
    listeners.forEach((listener) => listener());
  };
  return { api, finalize };
}

describe('createStartupLog', () => {
  it('logs the state at its start and when the listener runs', () => {
    const { api, finalize } = createLifecycle();
    const log = createStartupLog(api);
    const first = log.getEntries();
    expect(first).toEqual(['The log starts: isFinalized() returns false']);
    expect(log.getEntries()).toBe(first);

    const listener = vi.fn();
    const unsubscribe = log.subscribe(listener);
    finalize();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(log.getEntries()).toEqual([
      'The log starts: isFinalized() returns false',
      'The listener runs: isFinalized() returns true',
    ]);

    unsubscribe();
    finalize();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('has one entry when it is created in an app that is finalized', () => {
    const { api } = createLifecycle(true);
    expect(createStartupLog(api).getEntries()).toEqual([
      'The log starts: isFinalized() returns true',
    ]);
  });
});
