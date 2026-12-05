import type { JsonObject } from '@backstage/types';
import type { ConfigChoice } from '../embedded/ConfigChoices';

export interface Bindings extends ConfigChoice {
  /** The value of `app.routes.bindings`. */
  bindings: { [externalRoute: string]: string | false };
  /** Entries of `app.extensions` that go with the bindings. */
  extensions?: JsonObject[];
}

export const bindings: Bindings[] = [
  {
    label: 'No bindings',
    description: 'Only the external route with a default target leads somewhere.',
    bindings: {},
  },
  {
    label: 'Support',
    description: 'The help of the orders plugin is the page of the support plugin.',
    bindings: { 'orders.help': 'support.root' },
  },
  {
    label: 'Help desk',
    description: 'The same link of the same plugin now leads to the help desk.',
    bindings: { 'orders.help': 'helpdesk.root' },
  },
  {
    label: 'Another path',
    description: 'The page of the support plugin moves. The binding names its route, not its path.',
    bindings: { 'orders.help': 'support.root' },
    extensions: [{ 'page:support': { config: { path: '/contact' } } }],
  },
  {
    label: 'No handbook',
    description: 'The value false takes the default target away.',
    bindings: { 'orders.help': 'support.root', 'orders.handbook': false },
  },
  {
    label: 'A mistake',
    description: 'A route that no plugin has stops the app.',
    bindings: { 'orders.help': 'support.start' },
  },
];
