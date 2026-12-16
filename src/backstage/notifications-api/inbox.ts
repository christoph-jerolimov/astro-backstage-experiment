import type { Entity } from '@backstage/catalog-model';
import type { NotificationsApi } from '@backstage/plugin-notifications';
import { BrowserSignals } from '../notifications-intro/BrowserSignals';
import { NotificationsBackend } from '../notifications-intro/NotificationsBackend';

/** The user of an app without a sign-in page. */
const VIEWER = 'user:default/guest';

const guest: Entity = {
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'User',
  metadata: { name: 'guest', namespace: 'default' },
  spec: {},
};

const toGuest = { type: 'entity', entityRef: VIEWER } as const;

/**
 * A notifications API without a backend, with four notifications from before. The backend
 * of another post stores them, here it has a clock that starts at a fixed time and is one
 * minute later with every question, so that every run of the app looks the same.
 */
export function createInbox(): NotificationsApi {
  let time = Date.parse('2026-12-01T10:00:00Z');
  const backend = new NotificationsBackend({
    entities: [guest],
    viewer: VIEWER,
    signals: new BrowserSignals(),
    now: () => new Date((time += 60_000)),
  });

  backend.send(
    {
      recipients: { type: 'broadcast' },
      payload: { title: 'Welcome to the portal', severity: 'low', topic: 'portal' },
    },
    'plugin:portal',
    new Date('2026-11-27T08:00:00Z'),
  );
  backend.send(
    {
      recipients: toGuest,
      payload: {
        title: 'The certificate of shop-api expires in 3 days',
        severity: 'critical',
        topic: 'certificates',
      },
    },
    'plugin:certificates',
    new Date('2026-11-30T16:20:00Z'),
  );
  backend.send(
    {
      recipients: toGuest,
      payload: { title: 'Shop API has new documentation', topic: 'docs' },
    },
    'plugin:techdocs',
    new Date('2026-12-01T09:00:00Z'),
  );
  backend.send(
    {
      recipients: toGuest,
      payload: { title: 'The pipeline of shop-api failed', severity: 'high', topic: 'pipelines' },
    },
    'plugin:pipelines',
    new Date('2026-12-01T09:45:00Z'),
  );
  // The user has read the first one, and has saved the second one for later.
  backend.api.updateNotifications({ ids: ['notification-1'], read: true });
  backend.api.updateNotifications({ ids: ['notification-2'], saved: true });

  return backend.api;
}
