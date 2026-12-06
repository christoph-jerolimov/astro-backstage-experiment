import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalExtensions, portalFeatures } from './portalFeatures';

/** A small developer portal: a home page, a catalog, templates and a search. */
export default function PortalApp() {
  return (
    <EmbeddedBackstageApp
      title="Developer portal"
      features={portalFeatures}
      extensions={portalExtensions}
      initialPath="/home"
    />
  );
}
