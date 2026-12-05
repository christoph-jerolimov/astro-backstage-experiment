import { useMemo, useState } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { createFlagsPlugin } from './flagsPlugin';
import { reportsPlugin } from './reportsPlugin';

/**
 * An app with a plugin whose extensions depend on feature flags, and a page that turns the
 * flags on. A new `key` creates the app again, as a reload of the browser tab would.
 */
export default function ConditionalExtensionsApp() {
  const [starts, setStarts] = useState(0);
  const features = useMemo(
    () => [reportsPlugin, createFlagsPlugin({ restart: () => setStarts((count) => count + 1) })],
    [],
  );

  return (
    <EmbeddedBackstageApp key={starts} title="Conditional extensions app" features={features} />
  );
}
