import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { bakeryPlugin } from './bakeryPlugin';
import { choices } from './choices';
import { priceTagModule } from './priceTagModule';

const features = [bakeryPlugin, priceTagModule];

/** Every choice creates the app again, as a change of the `app-config.yaml` and a reload would. */
export default function SwappableComponentsApiApp() {
  const [selected, setSelected] = useState(0);
  const choice = choices[selected];

  return (
    <div>
      <ConfigChoices
        label="Config of the price tag"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
        config={{ app: { extensions: choice.extensions } }}
      />
      <EmbeddedBackstageApp
        key={choice.label}
        title="Swappable components API app"
        features={features}
        extensions={choice.extensions}
      />
    </div>
  );
}
