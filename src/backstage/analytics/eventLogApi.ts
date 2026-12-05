import { createApiRef, type AnalyticsEvent } from '@backstage/frontend-plugin-api';

export interface EventLogApi {
  /** Returns the same array until an event is added, oldest event first. */
  getEvents(): AnalyticsEvent[];
  add(event: AnalyticsEvent): void;
  subscribe(listener: () => void): () => void;
}

export const eventLogApiRef = createApiRef<EventLogApi>().with({
  id: 'event-log',
  pluginId: 'event-log',
});

/** Keeps the events in memory. A real implementation sends them to an analytics service. */
export function createEventLogApi(): EventLogApi {
  let events: AnalyticsEvent[] = [];
  const listeners = new Set<() => void>();
  return {
    getEvents: () => events,
    add(event) {
      events = [...events, event];
      for (const listener of [...listeners]) {
        listener();
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
