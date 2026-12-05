import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { bindings } from './bindings';
import { ordersPlugin } from './ordersPlugin';
import { handbookPlugin, helpdeskPlugin, supportPlugin } from './targetPlugins';

const features = [ordersPlugin, supportPlugin, helpdeskPlugin, handbookPlugin];

/**
 * Four plugins that don't import each other. The bindings of the config connect them. Every
 * choice creates the app again, as a change of the `app-config.yaml` and a reload would.
 */
export default function RouteBindingsApp() {
  const [selected, setSelected] = useState(0);
  const choice = bindings[selected];

  return (
    <div>
      <ConfigChoices
        label="Bindings of app.routes"
        choices={bindings}
        selected={selected}
        onSelect={setSelected}
        config={{
          app: {
            routes: { bindings: choice.bindings },
            ...(choice.extensions && { extensions: choice.extensions }),
          },
        }}
      />
      <EmbeddedBackstageApp
        key={choice.label}
        title="Route bindings app"
        features={features}
        routeBindings={choice.bindings}
        extensions={choice.extensions}
      />
    </div>
  );
}
