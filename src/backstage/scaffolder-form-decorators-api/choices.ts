import type { JsonValue } from '@backstage/types';
import type { ConfigChoice } from '../embedded/ConfigChoices';

/** The ID of the form decorator extension of the module. */
const REQUESTED_BY_DECORATOR = 'scaffolder-form-decorator:scaffolder/requested-by';

/** Two configs of the same app. `extensions` are entries for `app.extensions`. */
export const choices: (ConfigChoice & { extensions: JsonValue[] })[] = [
  {
    label: 'With the decorator of the module',
    description: 'The module adds the decorator requested-by, the API returns it.',
    extensions: [],
  },
  {
    label: 'Decorator turned off',
    description: 'The config turns the extension of the decorator off. The API has none.',
    extensions: [{ [REQUESTED_BY_DECORATOR]: false }],
  },
];
