import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { MemoryStorage } from '../embedded/MemoryStorage';
import { homeExtensions, homeFeaturesWith } from './homeFeatures';
import { layouts } from './layouts';

/** Every layout has a storage of its own. */
const storages = Object.fromEntries(layouts.map(({ label }) => [label, new MemoryStorage()]));

/**
 * The same plugins with different default layouts for the home page. Every choice creates the
 * app again, as a change of the `app-config.yaml` and a reload would.
 */
export default function HomeLayoutsApp() {
  const [selected, setSelected] = useState(0);
  const { label, config } = layouts[selected];
  const features = useMemo(() => homeFeaturesWith(storages[label]), [label]);
  const shown: JsonValue[] = config ? [{ 'page:home': { config } }] : [];

  return (
    <div>
      <ConfigChoices
        label="Default layouts of the home page"
        choices={layouts}
        selected={selected}
        onSelect={setSelected}
        config={config && { app: { extensions: shown } }}
      />
      <EmbeddedBackstageApp
        key={label}
        title="Home layouts app"
        features={features}
        extensions={[...homeExtensions, ...shown]}
        initialPath="/home"
      />
    </div>
  );
}
