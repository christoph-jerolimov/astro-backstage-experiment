import catalogGraphPlugin from '@backstage/plugin-catalog-graph/alpha';
import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonObject, JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { graphEntities, type GraphQuestion } from './graphCatalog';

const features = [
  ...catalogWith(new BrowserCatalogClient({ entities: graphEntities })),
  orgPlugin,
  catalogGraphPlugin,
];

/** Entries of `app.extensions` for the catalog of this small portal. */
const catalogExtensions: JsonValue[] = [
  // Everybody is a guest here and owns nothing, so the list starts with all entities.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  // The picture on an entity page zooms with the mouse wheel. In a post, the wheel scrolls.
  { 'entity-card:catalog-graph/relations': { config: { zoom: 'disabled' } } },
];

export interface Question extends GraphQuestion {
  label: string;
  description: string;
}

/** Every question is a config of the graph page: where the graph starts, and what it follows. */
export const questions: Question[] = [
  {
    label: 'What is in the shop?',
    description:
      'The graph starts at the system, and goes one step: the parts of the system, and the team that owns it.',
    rootEntityRefs: ['system:default/shop'],
    maxDepth: 1,
  },
  {
    label: 'What breaks with the database?',
    description:
      'The graph starts at the database and follows only the dependencies, as far as they go.',
    rootEntityRefs: ['resource:default/orders-db'],
    selectedRelations: ['dependsOn', 'dependencyOf'],
  },
  {
    label: 'Who uses the orders API?',
    description:
      'The graph starts at the API and follows only the relations of APIs: one component provides it, two consume it.',
    rootEntityRefs: ['api:default/orders-api'],
    selectedRelations: ['apiProvidedBy', 'providesApi', 'consumesApi', 'apiConsumedBy'],
    maxDepth: 1,
  },
  {
    label: 'What does the backend team own?',
    description:
      'The graph starts at the team and follows the ownership. The people of the team are not in it.',
    rootEntityRefs: ['group:default/team-backend'],
    selectedRelations: ['ownerOf', 'ownedBy'],
    maxDepth: 1,
  },
  {
    label: 'Everything',
    description:
      'The graph starts at the system and has no limits. It reaches the second system and all people, because everything is related to everything in the end.',
    rootEntityRefs: ['system:default/shop'],
  },
];

/** The config of the graph page for a question, as it looks under `app.extensions`. */
export function configOf(question: GraphQuestion): JsonObject {
  const { rootEntityRefs, maxDepth, selectedKinds, selectedRelations } = question;
  return {
    rootEntityRefs,
    ...(maxDepth !== undefined && { maxDepth }),
    ...(selectedKinds && { selectedKinds }),
    ...(selectedRelations && { selectedRelations }),
  };
}

/**
 * The graph of the catalog zooms with the mouse wheel. In a post, the wheel has to scroll the
 * post. So the wheel only reaches the graph together with the Ctrl key, as on a map in a page.
 */
function keepWheelForThePost(event: React.WheelEvent) {
  if (!event.ctrlKey && !event.metaKey) {
    event.stopPropagation();
  }
}

/**
 * A portal with the catalog and the catalog graph plugin, on the graph page. The buttons
 * above the portal are questions, each one is a config of the graph page.
 */
export default function GraphIntroApp() {
  const [selected, setSelected] = useState(0);
  const question = questions[selected];
  const pageConfig = useMemo(() => configOf(question), [question]);
  const extensions = useMemo(
    () => [...catalogExtensions, { 'page:catalog-graph': { config: pageConfig } }],
    [pageConfig],
  );

  return (
    <div>
      <ConfigChoices
        label="Questions for the graph"
        choices={questions}
        selected={selected}
        onSelect={setSelected}
        config={{ app: { extensions: [{ 'page:catalog-graph': { config: pageConfig } }] } }}
      />
      <div onWheelCapture={keepWheelForThePost}>
        <EmbeddedBackstageApp
          key={selected}
          title="Graph portal"
          features={features}
          extensions={extensions}
          initialPath="/catalog-graph"
        />
      </div>
    </div>
  );
}
