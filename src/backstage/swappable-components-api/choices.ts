import type { JsonValue } from '@backstage/types';
import type { ConfigChoice } from '../embedded/ConfigChoices';

export interface Choice extends ConfigChoice {
  extensions: JsonValue[];
}

/** The module of the app is always installed, the config turns its extension off and on. */
export const choices: Choice[] = [
  {
    label: 'Default component',
    description:
      'The extension of the module is off. The API returns the default implementation, the one of the plugin.',
    extensions: [{ 'component:app/price-tag': false }],
  },
  {
    label: 'Replaced by the app',
    description:
      'The extension of the module is on. The same call of the API returns the component of the app.',
    extensions: [{ 'component:app/price-tag': true }],
  },
];
