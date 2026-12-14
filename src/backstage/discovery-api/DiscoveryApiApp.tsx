import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import type { JsonObject } from '@backstage/types';
import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { backendFetchModule } from '../identity/backendFetchModule';
import { discoveryConfig } from './discoveryConfig';
import { gatewayDiscoveryModule } from './gatewayDiscoveryModule';
import { weatherBackend } from './weatherBackend';
import { weatherPlugin } from './weatherPlugin';

// The post has no backend. The fetch API of the app gives its requests to a function.
const fetchModule = backendFetchModule({ backend: weatherBackend, withToken: false });

const choices: {
  label: string;
  description: string;
  features: FrontendFeature[];
  config?: JsonObject;
}[] = [
  {
    label: 'No config',
    description: 'Every plugin is below /api of the backend, at backend.baseUrl of the config.',
    features: [weatherPlugin, fetchModule],
  },
  {
    label: 'discovery.endpoints',
    description: 'The config sends some plugins to another address.',
    features: [weatherPlugin, fetchModule],
    config: discoveryConfig,
  },
  {
    label: 'A module',
    description: 'A module of the app replaces the discovery API.',
    features: [weatherPlugin, fetchModule, gatewayDiscoveryModule],
  },
];

export default function DiscoveryApiApp() {
  const [selected, setSelected] = useState(0);
  const choice = choices[selected];
  return (
    <div>
      <ConfigChoices
        label="Discovery"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
        config={choice.config}
      />
      <EmbeddedBackstageApp
        title="Discovery API app"
        features={choice.features}
        config={choice.config}
      />
    </div>
  );
}
