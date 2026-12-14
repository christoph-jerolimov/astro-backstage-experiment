import type { AnalyticsEvent } from '@backstage/frontend-plugin-api';

/** The parts of an event as short texts, for a list of events. */
export interface EventTexts {
  /** The action, the subject and the value: `rate Install the app (1)`. */
  summary: string;
  /** The attributes of the event as `key=value` pairs, empty without attributes. */
  attributes: string;
  /** The context of the event as `key=value` pairs. */
  context: string;
}

const pairs = (values: object = {}) =>
  Object.entries(values)
    // A context can have keys without a value, an analytics service has no use for them.
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${value}`)
    .join(' ');

export function formatEvent(event: AnalyticsEvent): EventTexts {
  const value = event.value === undefined ? '' : ` (${event.value})`;
  return {
    summary: `${event.action} ${event.subject}${value}`,
    attributes: pairs(event.attributes),
    context: pairs(event.context),
  };
}
