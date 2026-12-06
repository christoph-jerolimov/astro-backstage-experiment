import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { catalogFiles } from '../portal/portalCatalog';
import { BrowserSignals } from './BrowserSignals';
import guest from './guest.yaml?raw';
import { NotificationsBackend } from './NotificationsBackend';

/** The user of an app without a sign-in page. */
export const VIEWER = 'user:default/guest';

/** The entities of the shop, and the guest as a member of one of its teams. */
export const entities = addRelations(
  [...Object.values(catalogFiles), guest]
    .flatMap(parseCatalog)
    .filter((entity) => entity.kind !== 'Template'),
);

const HOUR = 60 * 60 * 1000;

/**
 * A backend with two notifications from before the post was opened. Their age is counted
 * from now, so the page always shows the same texts for it.
 */
export function createBackend() {
  const signals = new BrowserSignals();
  const backend = new NotificationsBackend({ entities, viewer: VIEWER, signals });
  backend.send(
    {
      recipients: { type: 'broadcast' },
      payload: {
        title: 'Welcome to the portal',
        description: 'Star the components you work with, they are on your home page then.',
        severity: 'low',
        topic: 'portal',
      },
    },
    'plugin:portal',
    new Date(Date.now() - 3 * 24 * HOUR),
  );
  backend.send(
    {
      recipients: { type: 'entity', entityRef: 'group:default/team-backend' },
      payload: {
        title: 'Shop API has new documentation',
        description: 'Grace added a page about deployments.',
        link: '/catalog/default/component/shop-api',
        topic: 'docs',
      },
    },
    'plugin:techdocs',
    new Date(Date.now() - 2 * HOUR),
  );
  return { signals, backend };
}
