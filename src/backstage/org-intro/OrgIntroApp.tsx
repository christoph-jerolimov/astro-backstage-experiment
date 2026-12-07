import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { orgEntities } from './orgCatalog';

const features = [...catalogWith(new BrowserCatalogClient({ entities: orgEntities })), orgPlugin];

/** Entries of `app.extensions` for the catalog of this small portal. */
const catalogExtensions: JsonValue[] = [
  // Everybody is a guest here and owns nothing, so the list starts with all entities.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
];

export const choices: { label: string; description: string; extensions: JsonValue[] }[] = [
  {
    label: 'As installed',
    description:
      'The members card lists the people of the group itself. The ownership card has a switch for the groups below it.',
    extensions: [],
  },
  {
    label: 'A switch for the members',
    description:
      'The members card gets a switch too. With it, a department lists the people of all its teams.',
    extensions: [
      { 'entity-card:org/members-list': { config: { showAggregateMembersToggle: true } } },
    ],
  },
  {
    label: 'Everything below, always',
    description:
      'Both cards start with the groups below. A department shows all its people and everything that its teams own.',
    extensions: [
      {
        'entity-card:org/members-list': {
          config: { initialRelationAggregation: 'aggregated', showAggregateMembersToggle: true },
        },
      },
      { 'entity-card:org/ownership': { config: { initialRelationAggregation: 'aggregated' } } },
    ],
  },
];

/**
 * A portal with the catalog and the org plugin, on the page of a department. The buttons
 * above the portal are what the administrators of a portal can set for the cards of the
 * org plugin.
 */
export default function OrgIntroApp() {
  const [selected, setSelected] = useState(0);
  const { extensions } = choices[selected];
  const allExtensions = useMemo(() => [...catalogExtensions, ...extensions], [extensions]);

  return (
    <div>
      <ConfigChoices
        label="Config of the org plugin"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
        config={extensions.length > 0 ? { app: { extensions } } : undefined}
      />
      <EmbeddedBackstageApp
        key={selected}
        title="Organization portal"
        features={features}
        extensions={allExtensions}
        initialPath="/catalog/default/group/engineering"
      />
    </div>
  );
}
