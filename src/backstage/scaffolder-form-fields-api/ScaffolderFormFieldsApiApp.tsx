import { useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { serviceNameFieldModule } from '../form-fields/serviceNameFieldModule';
import { templates } from '../form-fields/templates';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { smallScaffolder } from '../scaffolder/scaffolderConfig';
import { choices } from './choices';
import { formFieldListPlugin } from './formFieldListPlugin';

// The scaffolder with one template, the module with the field that the template uses, and
// the plugin of this post.
const features = [...inMemoryScaffolder(templates), serviceNameFieldModule, formFieldListPlugin];

/** Every choice creates the app again, as a change of the `app-config.yaml` would. */
export default function ScaffolderFormFieldsApiApp() {
  const [selected, setSelected] = useState(0);
  const choice = choices[selected];
  const extensions = useMemo(() => [...smallScaffolder, ...choice.extensions], [choice]);

  return (
    <div>
      <ConfigChoices
        label="Config of the app"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
        config={choice.extensions.length ? { app: { extensions: choice.extensions } } : undefined}
      />
      <EmbeddedBackstageApp
        key={choice.label}
        title="Form fields API app"
        features={features}
        extensions={extensions}
      />
    </div>
  );
}
