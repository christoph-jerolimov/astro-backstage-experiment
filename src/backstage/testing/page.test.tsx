import { coreExtensionData } from '@backstage/frontend-plugin-api';
import { createExtensionTester, renderInTestApp } from '@backstage/frontend-test-utils';
import { entityRouteRef } from '@backstage/plugin-catalog-react';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { onCallApiRef, type OnCallApi } from '../first-plugin/api';
import { shiftsPage } from '../first-plugin/step2';

const withOneShift: OnCallApi = {
  getShifts: async () => [
    { team: 'group:default/team-backend', person: 'Grace Hopper', until: 'Monday' },
  ],
};

// The page links to entities. A link needs a path for the route of the entity page, and
// the test app has no catalog plugin that would give one.
const mountedRoutes = { '/catalog/:namespace/:kind/:name': entityRouteRef };

describe('the page of the on-call plugin', () => {
  it('lists the shifts of the API, with a link to the team', async () => {
    const tester = createExtensionTester(shiftsPage);

    renderInTestApp(tester.reactElement(), {
      apis: [[onCallApiRef, withOneShift]],
      mountedRoutes,
    });

    // The page loads the shifts first. `findBy` waits for them.
    const list = await screen.findByRole('list', { name: 'Shifts' });
    const shifts = within(list).getAllByRole('listitem');
    expect(shifts.map((shift) => shift.textContent)).toEqual([
      'team-backend: Grace Hopper until Monday',
    ]);
    expect(screen.getByRole('link', { name: 'team-backend' }).getAttribute('href')).toBe(
      '/catalog/default/group/team-backend',
    );
  });

  it('shows the message of an error', async () => {
    const failing: OnCallApi = {
      getShifts: async () => {
        throw new Error('The backend answered with the status 503');
      },
    };

    renderInTestApp(createExtensionTester(shiftsPage).reactElement(), {
      apis: [[onCallApiRef, failing]],
      mountedRoutes,
    });

    const alert = await screen.findByText(/The shifts are not available/);
    expect(alert.textContent).toContain('The backend answered with the status 503');
    expect(screen.queryByRole('list', { name: 'Shifts' })).toBeNull();
  });

  it('has the path /on-call, and the config of an app can change it', () => {
    // A test can read the data that an extension gives to its parent, without rendering.
    expect(createExtensionTester(shiftsPage).get(coreExtensionData.routePath)).toBe('/on-call');

    const moved = createExtensionTester(shiftsPage, { config: { path: '/shifts' } });
    expect(moved.get(coreExtensionData.routePath)).toBe('/shifts');
  });
});
