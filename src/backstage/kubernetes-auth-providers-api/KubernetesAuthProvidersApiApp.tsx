import kubernetesPlugin from '@backstage/plugin-kubernetes/alpha';
import { useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { authProvidersModule } from './authProvidersModule';
import { credentialsPlugin } from './credentialsPlugin';

const choices = [
  {
    label: 'Without Keycloak',
    description: 'The app has auth APIs for Google, Microsoft and Okta.',
    withKeycloak: false,
  },
  {
    label: 'With Keycloak',
    description: 'The module of the app adds Keycloak to the OIDC providers.',
    withKeycloak: true,
  },
];

/**
 * An app with a page that asks the Kubernetes auth providers API for credentials. The
 * Kubernetes plugin is installed for the module that replaces its API. Its tab needs the
 * catalog, which this app does not have.
 */
export default function KubernetesAuthProvidersApiApp() {
  const [selected, setSelected] = useState(0);
  const { withKeycloak } = choices[selected];
  const features = useMemo(
    () => [credentialsPlugin, kubernetesPlugin, authProvidersModule({ withKeycloak })],
    [withKeycloak],
  );
  return (
    <div>
      <ConfigChoices
        label="The OIDC providers of the app"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
      />
      <EmbeddedBackstageApp
        key={selected}
        title="Kubernetes auth providers API app"
        features={features}
      />
    </div>
  );
}
