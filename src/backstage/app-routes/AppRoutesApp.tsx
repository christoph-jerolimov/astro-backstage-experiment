import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';
import { movedPagesPlugin } from './movedPagesPlugin';

const features = [servicesPlugin, movedPagesPlugin];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  {
    'app/routes': {
      config: {
        redirects: [
          // A parameter of the old path can be used in the new one.
          { from: '/svc/:name', to: '/services/:name' },
          { from: '/info', to: '/about' },
        ],
      },
    },
  },
];

export default function AppRoutesApp() {
  return (
    <EmbeddedBackstageApp
      title="App routes app"
      features={features}
      extensions={extensions}
      initialPath="/old-links"
    />
  );
}
