import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { errorsPlugin } from './errorsPlugin';
import { toastErrorModule } from './toastErrorModule';

const choices: { label: string; description: string; features: FrontendFeature[] }[] = [
  {
    label: 'The default',
    description: 'The error API of the app plugin shows the message of an error.',
    features: [errorsPlugin],
  },
  {
    label: 'A module',
    description:
      'A module of the app replaces the error API: errors get a title, an AbortError is not shown.',
    features: [errorsPlugin, toastErrorModule],
  },
];

export default function ErrorApiApp() {
  const [selected, setSelected] = useState(0);
  return (
    <div>
      <ConfigChoices
        label="Error API"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
      />
      <EmbeddedBackstageApp title="Error API app" features={choices[selected].features} />
    </div>
  );
}
