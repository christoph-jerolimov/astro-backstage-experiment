import { MutableCatalog } from '../catalog/MutableCatalog';
import { BrowserSignals } from '../notifications-intro/BrowserSignals';
import { NotificationsBackend } from '../notifications-intro/NotificationsBackend';
import { entities, VIEWER } from '../notifications-intro/notificationsWorld';
import type { BrowserAction } from '../scaffolder/InMemoryScaffolderApi';
import type { TemplateEntity } from '../scaffolder/templateEntity';
import { parseCatalog } from '../portal/parseCatalog';
import { skeleton } from '../templates-intro/templatesWorld';
import { browserActions, Repositories } from '../templates-intro/world';
import { Deliveries, notificationAction } from './notificationAction';
import templateFile from './template.yaml?raw';

/** The template of the post, read from its file. */
export const template = parseCatalog(templateFile)[0] as TemplateEntity;

/** A notification of a backend plugin has the plugin as its origin. */
export const ORIGIN = 'plugin:scaffolder';

/**
 * What the app of the post works with: a catalog with the shop and the guest in a team, a
 * notifications backend without notifications, and the actions of the template.
 */
export function createWorld() {
  const signals = new BrowserSignals();
  const backend = new NotificationsBackend({ entities, viewer: VIEWER, signals });
  const catalog = new MutableCatalog(entities);
  catalog.register([template]);
  const deliveries = new Deliveries();
  // The switch of the post: a notifications backend that is down answers nobody.
  const state = { up: true };

  const actions: { [id: string]: BrowserAction } = {
    ...browserActions({ skeleton, repositories: new Repositories(), catalog }),
    'notification:send': notificationAction((call) => {
      if (!state.up) {
        // The message of the notification service of the backend.
        throw new Error('Failed to send notifications: Error: Request failed with status 503');
      }
      const sent = backend.send(call, ORIGIN);
      deliveries.add({ call, sent });
      return sent;
    }),
  };

  return { signals, backend, catalog, deliveries, actions, state };
}
