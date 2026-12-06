import { mockApis, renderTestApp } from '@backstage/frontend-test-utils';
import { entityRouteRef } from '@backstage/plugin-catalog-react';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createOnCallBackend, type SeenRequest } from '../first-plugin/onCallBackend';
import { onCallPlugin } from '../first-plugin/step3';

describe('the on-call plugin in an app', () => {
  it('shows the shifts of the backend on its page', async () => {
    const requests: SeenRequest[] = [];
    const backend = createOnCallBackend({ down: false, onRequest: (r) => requests.push(r) });

    // An app with the whole plugin: its page, its real client, and its API extension.
    renderTestApp({
      features: [onCallPlugin],
      // Only the network is fake.
      apis: [
        mockApis.fetch({
          baseImplementation: backend,
          resolvePluginProtocol: { discoveryApi: mockApis.discovery() },
        }),
      ],
      mountedRoutes: { '/catalog/:namespace/:kind/:name': entityRouteRef },
      initialRouteEntries: ['/on-call'],
    });

    const list = await screen.findByRole('list', { name: 'Shifts' });
    const shifts = within(list).getAllByRole('listitem');
    expect(shifts.map((shift) => shift.textContent)).toEqual([
      'team-web: Ada Lovelace until Friday',
      'team-backend: Grace Hopper until Monday',
    ]);
    expect(requests).toEqual([{ method: 'GET', path: '/api/on-call/shifts', status: 200 }]);
  });

  it('keeps the IDs of its extensions', () => {
    // Apps have these IDs in their config. A new ID is a breaking change of the plugin.
    // `getExtension` throws for an ID that the plugin does not have.
    expect(() => onCallPlugin.getExtension('page:on-call')).not.toThrow();
    expect(() => onCallPlugin.getExtension('api:on-call')).not.toThrow();
    expect(() => onCallPlugin.getExtension('entity-card:on-call')).not.toThrow();
  });
});
