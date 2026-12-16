import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { integrationsConfig } from './integrationsConfig';
import { sourcesPlugin } from './sourcesPlugin';

const features = [sourcesPlugin];

export default function ScmIntegrationsApiApp() {
  return (
    <EmbeddedBackstageApp
      title="SCM integrations app"
      features={features}
      config={integrationsConfig}
    />
  );
}
