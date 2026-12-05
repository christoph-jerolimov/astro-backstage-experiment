import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { scaffolderPaths, smallScaffolder } from '../scaffolder/scaffolderConfig';
import { templates } from '../template-filters/templates';

const features = inMemoryScaffolder(templates);

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallScaffolder,
  {
    'sub-page:scaffolder/templates': {
      config: {
        enableBackstageUi: true,
        // A group has a title and a filter for the templates that belong to it.
        groups: [
          { title: 'For the backend', filter: { 'metadata.tags': { $contains: 'java' } } },
          { title: 'For the frontend', filter: { 'metadata.tags': { $contains: 'react' } } },
        ],
        // Templates that don't match this filter are not on the page at all.
        templateFilter: { $not: { 'metadata.tags': { $contains: 'experimental' } } },
      },
    },
  },
];

export default function TemplateGroupsApp() {
  return (
    <EmbeddedBackstageApp
      title="Template groups app"
      features={features}
      extensions={extensions}
      initialPath={scaffolderPaths.templates}
    />
  );
}
