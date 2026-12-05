import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalNavModule } from './portalNavModule';
import { portalPlugins } from './portalPlugins';

const features = [...portalPlugins, portalNavModule];

export default function NavContentApp() {
  return <EmbeddedBackstageApp title="Navigation app" features={features} />;
}
