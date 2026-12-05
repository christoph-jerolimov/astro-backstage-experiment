import type { JsonValue } from '@backstage/types';

export interface Preset {
  label: string;
  /** What the entries do, in one sentence. */
  description: string;
  /** The entries of `app.extensions`. */
  extensions: JsonValue[];
}

export const presets: Preset[] = [
  {
    label: 'No entries',
    description: 'The app as its plugins define it.',
    extensions: [],
  },
  {
    label: 'On and off',
    description: 'A page that is off by default is turned on, and a tab is turned off.',
    extensions: ['page:labs', { 'sub-page:settings/notifications': false }],
  },
  {
    label: 'Order',
    description: 'The extensions that the config names come first, in the order of their entries.',
    extensions: ['sub-page:billing', 'sub-page:settings/notifications'],
  },
  {
    label: 'Config',
    description: 'Each extension gets the config that its schema allows.',
    extensions: [
      { 'page:settings': { config: { title: 'Preferences' } } },
      { 'sub-page:settings/profile': { config: { title: 'Account', path: 'account' } } },
    ],
  },
  {
    label: 'Attachment',
    description: 'A tab moves to the input of another page.',
    extensions: [
      'page:labs',
      { 'sub-page:billing': { attachTo: { id: 'page:labs', input: 'pages' } } },
    ],
  },
  {
    label: 'A mistake',
    description: 'A value that the schema of the extension does not allow stops the app.',
    extensions: [{ 'sub-page:settings/profile': { config: { title: 42 } } }],
  },
];
