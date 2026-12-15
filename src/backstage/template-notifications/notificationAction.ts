import type { Sent, SendOptions } from '../notifications-intro/NotificationsBackend';
import type { BrowserAction } from '../scaffolder/InMemoryScaffolderApi';

/** A notification that a template has sent, and what the notifications backend did with it. */
export interface Delivery {
  call: SendOptions;
  sent: Sent;
}

/**
 * What the notifications backend got from the templates of a post. Notifications for other
 * users are not on the page of the viewer, this list has all of them.
 */
export class Deliveries {
  #deliveries: Delivery[] = [];
  #listeners = new Set<() => void>();

  getAll = (): Delivery[] => this.#deliveries;

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  add(delivery: Delivery) {
    this.#deliveries = [...this.#deliveries, delivery];
    this.#listeners.forEach((listener) => listener());
  }
}

const text = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

/**
 * The action `notification:send`, with the input of the one in
 * `@backstage/plugin-scaffolder-backend-module-notifications`. That one calls the notification
 * service of the backend. This one calls `send`, which throws when the notifications backend
 * does not answer.
 */
export function notificationAction(send: (call: SendOptions) => Sent): BrowserAction {
  return ({ input, log }) => {
    const { recipients, entityRefs, optional } = input;
    log(`Sending notification to ${recipients}`);
    if (recipients !== 'broadcast' && recipients !== 'entity') {
      throw new Error('The recipients must be broadcast or entity');
    }
    if (recipients === 'entity' && !Array.isArray(entityRefs)) {
      if (optional !== true) {
        throw new Error('Entity references must be provided');
      }
      return;
    }

    // A notification has a `description`, the action calls it `info`.
    const fields = {
      title: text(input.title) ?? '',
      description: text(input.info),
      link: text(input.link),
      severity: text(input.severity) as SendOptions['payload']['severity'],
      topic: text(input.topic),
      scope: text(input.scope),
    };
    const call: SendOptions = {
      recipients:
        recipients === 'broadcast'
          ? { type: 'broadcast' }
          : { type: 'entity', entityRef: (entityRefs as unknown[]).map(String) },
      // Without the fields that the step does not have.
      payload: JSON.parse(JSON.stringify(fields)),
    };

    try {
      send(call);
    } catch (error) {
      log(`Failed to send notification: ${error}`, 'error');
      // A step with `optional` is done all the same, and the task goes on.
      if (optional !== true) {
        throw error;
      }
    }
  };
}
