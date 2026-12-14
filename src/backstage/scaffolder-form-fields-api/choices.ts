import type { JsonValue } from '@backstage/types';
import type { ConfigChoice } from '../embedded/ConfigChoices';

/** The ID of the form field extension of the module. */
const SERVICE_NAME_FIELD = 'scaffolder-form-field:scaffolder/service-name';

/** Two configs of the same app. `extensions` are entries for `app.extensions`. */
export const choices: (ConfigChoice & { extensions: JsonValue[] })[] = [
  {
    label: 'With the field of the module',
    description: 'The module adds the field ServiceName, the API returns it with the others.',
    extensions: [],
  },
  {
    label: 'Field turned off',
    description: 'The config turns the extension of the field off. The API does not load it.',
    extensions: [{ [SERVICE_NAME_FIELD]: false }],
  },
];
