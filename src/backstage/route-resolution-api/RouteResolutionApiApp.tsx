import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { helpPlugin, libraryPlugin } from './libraryPlugin';
import { routeBindings } from './routeBindings';

const features = [libraryPlugin, helpPlugin];

export default function RouteResolutionApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Route resolution API app"
      features={features}
      routeBindings={routeBindings}
    />
  );
}
