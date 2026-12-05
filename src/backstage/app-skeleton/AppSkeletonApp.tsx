import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { skeletonPlugin } from './skeletonPlugin';

const features = [skeletonPlugin];

/** The extensions of the skeleton are configured like all others, under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'app/routes': { config: { redirects: [{ from: '/start', to: '/' }] } } },
];

export default function AppSkeletonApp() {
  return (
    <EmbeddedBackstageApp
      title="App skeleton app"
      features={features}
      extensions={extensions}
      initialPath="/start"
    />
  );
}
