import { createExtensionTester, renderInTestApp } from '@backstage/frontend-test-utils';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { EntityCardBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { entities } from '../catalog/entities';
import { onCallApiRef } from '../first-plugin/api';
import { rootRouteRef } from '../first-plugin/step2';
import { onCallCard } from '../first-plugin/step3';
import { cardCases } from './cases';

const shopApi = entities.find((entity) => entity.metadata.name === 'shop-api')!;
const teamBackend = entities.find((entity) => entity.metadata.name === 'team-backend')!;

describe('the card of the on-call plugin', () => {
  it.each(cardCases)('says the right thing when $name', async ({ api, expected }) => {
    const tester = createExtensionTester(onCallCard);

    renderInTestApp(
      // The card asks for the entity of the page. In an app, the entity page provides it.
      <EntityProvider entity={shopApi}>{tester.reactElement()}</EntityProvider>,
      {
        apis: [[onCallApiRef, api]],
        // The card links to the page of the plugin. The route needs a path.
        mountedRoutes: { '/on-call': rootRouteRef },
      },
    );

    expect(await screen.findByText(expected)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'All shifts' }).getAttribute('href')).toBe('/on-call');
  });

  it('is for components only', () => {
    const tester = createExtensionTester(onCallCard);

    // The filter is data of the extension. The catalog plugin reads it in the same way.
    const filter = tester.get(EntityCardBlueprint.dataRefs.filterFunction);
    expect(filter?.(shopApi)).toBe(true);
    expect(filter?.(teamBackend)).toBe(false);
  });

  it('gives the catalog the data of an info card', () => {
    const tester = createExtensionTester(onCallCard);

    expect(tester.get(EntityCardBlueprint.dataRefs.type)).toBe('info');
    // The snapshot has the ID and the outputs. In a test, the plugin is called `test`.
    expect(tester.snapshot()).toEqual({
      id: 'entity-card:test',
      outputs: ['catalog.entity-card-type', 'catalog.entity-filter-function', 'core.reactElement'],
    });
  });
});
