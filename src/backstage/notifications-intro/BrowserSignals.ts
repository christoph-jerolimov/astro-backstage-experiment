import type { SignalApi, SignalSubscriber } from '@backstage/plugin-signals-react';
import type { JsonObject } from '@backstage/types';

type Listener = (message: JsonObject) => void;

/**
 * Signals without a backend. The signal API of Backstage keeps a WebSocket open, and the
 * signals backend pushes messages through it. Here, the one who has a message calls
 * `publish`, and the subscribers of the channel get it.
 */
export class BrowserSignals implements SignalApi {
  #channels = new Map<string, Set<Listener>>();

  subscribe<TMessage extends JsonObject = JsonObject>(
    channel: string,
    onMessage: (message: TMessage) => void,
  ): SignalSubscriber {
    const listeners = this.#channels.get(channel) ?? new Set();
    this.#channels.set(channel, listeners);
    const listener = onMessage as Listener;
    listeners.add(listener);
    return { unsubscribe: () => listeners.delete(listener) };
  }

  /** Sends a message to everyone who listens on the channel. Returns how many that are. */
  publish(channel: string, message: JsonObject): number {
    const listeners = [...(this.#channels.get(channel) ?? [])];
    // A copy for everyone, as messages that come over the network are.
    listeners.forEach((listener) => listener(JSON.parse(JSON.stringify(message))));
    return listeners.length;
  }
}
