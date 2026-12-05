import type { AnalyticsEvent } from '@backstage/frontend-plugin-api';
import { describe, expect, it, vi } from 'vitest';
import { createEventLogApi } from './eventLogApi';

const event = (subject: string): AnalyticsEvent => ({
  action: 'click',
  subject,
  context: { pluginId: 'test', extensionId: 'page:test' },
});

describe('createEventLogApi', () => {
  it('keeps the events in the order they are added', () => {
    const eventLogApi = createEventLogApi();

    eventLogApi.add(event('first'));
    eventLogApi.add(event('second'));

    expect(eventLogApi.getEvents().map(({ subject }) => subject)).toEqual(['first', 'second']);
  });

  it('returns a new array after an event and notifies the subscribers', () => {
    const eventLogApi = createEventLogApi();
    const before = eventLogApi.getEvents();
    const listener = vi.fn();
    const unsubscribe = eventLogApi.subscribe(listener);

    expect(eventLogApi.getEvents()).toBe(before);
    eventLogApi.add(event('first'));
    expect(eventLogApi.getEvents()).not.toBe(before);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    eventLogApi.add(event('second'));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
