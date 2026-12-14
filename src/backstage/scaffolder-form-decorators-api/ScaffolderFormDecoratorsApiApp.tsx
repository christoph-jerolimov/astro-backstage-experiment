import { useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { requestedByDecoratorModule } from '../form-decorators/requestedByDecoratorModule';
import { templates } from '../form-decorators/templates';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { smallScaffolder } from '../scaffolder/scaffolderConfig';
import { choices } from './choices';
import { formDecoratorListPlugin } from './formDecoratorListPlugin';

// The scaffolder with one template, the module with the decorator that the template asks
// for, and the plugin of this post.
const features = [
  ...inMemoryScaffolder(templates),
  requestedByDecoratorModule,
  formDecoratorListPlugin,
];

/** Every choice creates the app again, as a change of the `app-config.yaml` would. */
export default function ScaffolderFormDecoratorsApiApp() {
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
        title="Form decorators API app"
        features={features}
        extensions={extensions}
      />
    </div>
  );
}
