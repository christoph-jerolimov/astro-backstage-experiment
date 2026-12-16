import kubernetesPlugin from '@backstage/plugin-kubernetes/alpha';
import { useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { linkFormatterModule } from './linkFormatterModule';
import { linksPlugin } from './linksPlugin';

const choices = [
  {
    label: 'The formatters of Backstage',
    description: 'Seven dashboard apps. The one for EKS is not written, Shopview is unknown.',
    withAppFormatters: false,
  },
  {
    label: 'With the formatters of the app',
    description: 'The app replaces the formatter for EKS and adds one for Shopview.',
    withAppFormatters: true,
  },
];

/**
 * An app with a page that asks the cluster link formatter API for links. The Kubernetes
 * plugin is installed for the module that replaces its API. Its tab needs the catalog,
 * which this app does not have.
 */
export default function KubernetesClusterLinkFormatterApiApp() {
  const [selected, setSelected] = useState(0);
  const { withAppFormatters } = choices[selected];
  const features = useMemo(
    () => [linksPlugin, kubernetesPlugin, linkFormatterModule({ withAppFormatters })],
    [withAppFormatters],
  );
  return (
    <div>
      <ConfigChoices
        label="The formatters of the app"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
      />
      <EmbeddedBackstageApp
        key={selected}
        title="Cluster link formatter API app"
        features={features}
      />
    </div>
  );
}
