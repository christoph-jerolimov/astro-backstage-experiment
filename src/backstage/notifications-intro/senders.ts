import type { SendOptions } from './NotificationsBackend';

export interface Sender {
  /** Who gets the notification, as the label of a button. */
  label: string;
  /** The backend plugin that sends it. The origin of a notification is its sender. */
  origin: string;
  call: SendOptions;
}

/** Backend plugins of a portal, each with a notification that it sends. */
export const senders: Sender[] = [
  {
    label: 'To you',
    origin: 'plugin:catalog',
    call: {
      recipients: { type: 'entity', entityRef: 'user:default/guest' },
      payload: {
        title: 'Invoice worker has a new owner',
        description: 'Team Backend owns the component now.',
        link: '/catalog/default/component/invoice-worker',
        topic: 'catalog',
      },
    },
  },
  {
    label: 'To the owners of Shop API',
    origin: 'plugin:pipelines',
    call: {
      recipients: { type: 'entity', entityRef: 'component:default/shop-api' },
      payload: {
        title: 'The pipeline of Shop API failed',
        description: 'The tests of the main branch are red.',
        link: '/catalog/default/component/shop-api',
        severity: 'high',
        topic: 'pipelines',
        scope: 'pipeline:shop-api',
      },
    },
  },
  {
    label: 'To Team Web',
    origin: 'plugin:calendar',
    call: {
      recipients: { type: 'entity', entityRef: 'group:default/team-web' },
      payload: {
        title: 'Design review on Thursday',
        topic: 'meetings',
      },
    },
  },
  {
    label: 'To everyone',
    origin: 'plugin:portal',
    call: {
      recipients: { type: 'broadcast' },
      payload: {
        title: 'The portal is down on Friday evening',
        description: 'Maintenance from 18:00 to 20:00.',
        severity: 'low',
        topic: 'portal',
      },
    },
  },
];

/** The call of a sender, as it looks in the code of its backend plugin. */
export function callSource({ call }: Sender): string {
  const body = JSON.stringify(call, null, 2)
    // Keys of an object need no quotes in code, and its texts have single quotes.
    .replace(/^(\s*)"(\w+)":/gm, '$1$2:')
    .replace(/"([^"]*)"/g, "'$1'");
  return `await notifications.send(${body});`;
}
