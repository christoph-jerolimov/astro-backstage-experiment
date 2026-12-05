import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { billingPlugin } from '../sub-pages/billingPlugin';
import { settingsPlugin } from '../sub-pages/settingsPlugin';
import { labsPlugin } from './labsPlugin';
import { presets } from './presets';

const features = [settingsPlugin, billingPlugin, labsPlugin];

/**
 * The same plugins with different entries in `app.extensions`. Every choice creates the app
 * again, as a change of the `app-config.yaml` and a reload would.
 */
export default function ExtensionsConfigApp() {
  const [selected, setSelected] = useState(0);
  const { label, extensions } = presets[selected];

  return (
    <div>
      <ConfigChoices
        label="Entries of app.extensions"
        choices={presets}
        selected={selected}
        onSelect={setSelected}
        config={{ app: { extensions } }}
      />
      <EmbeddedBackstageApp
        key={label}
        title="Extensions config app"
        features={features}
        extensions={extensions}
      />
    </div>
  );
}
