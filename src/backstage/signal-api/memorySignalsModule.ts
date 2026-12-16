import {
  ApiBlueprint,
  createApiRef,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import { signalApiRef } from '@backstage/plugin-signals-react';
import signalsPlugin from '@backstage/plugin-signals/alpha';
import type { JsonObject } from '@backstage/types';
import { BrowserSignals } from '../notifications-intro/BrowserSignals';

/** What a backend does with the signals service: it sends a message to a channel. */
export interface SignalPublisher {
  /** Returns how many subscribers got the message. */
  publish(channel: string, message: JsonObject): number;
}

/** Not a part of Backstage: the page of this app plays the backend with it. */
export const signalPublisherApiRef = createApiRef<SignalPublisher>().with({
  id: 'plugin.signals.publisher',
  pluginId: 'signals',
});

/**
 * The signals plugin, and a module that replaces its signal API. The API of the plugin
 * opens a WebSocket to the signals backend, the one of the module keeps the subscribers in
 * memory.
 */
export function memorySignalsModule(): FrontendFeature[] {
  // One object behind both refs: what the publisher sends, the subscribers get.
  const signals = new BrowserSignals();
  return [
    signalsPlugin,
    createFrontendModule({
      pluginId: 'signals',
      extensions: [
        // Without a name, like the extension of the plugin. That makes it an override.
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({ api: signalApiRef, deps: {}, factory: () => signals }),
        }),
        ApiBlueprint.make({
          name: 'publisher',
          params: (defineParams) =>
            defineParams({ api: signalPublisherApiRef, deps: {}, factory: () => signals }),
        }),
      ],
    }),
  ];
}
