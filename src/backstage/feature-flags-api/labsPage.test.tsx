import { FeatureFlagState } from '@backstage/frontend-plugin-api';
import { mockApis, renderInTestApp } from '@backstage/frontend-test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LabsPage } from './labsPlugin';

describe('the page of the labs plugin', () => {
  it('reads the flags from the API, and saves a switch with merge', async () => {
    // The mock starts with these states. It has no flags until a test registers them.
    const featureFlagsApi = mockApis.featureFlags({
      initialStates: { 'labs-greeting': FeatureFlagState.Active },
    });
    featureFlagsApi.registerFlag({ name: 'labs-greeting', pluginId: 'labs' });
    featureFlagsApi.registerFlag({ name: 'labs-stats', pluginId: 'labs' });

    renderInTestApp(<LabsPage />, { apis: [featureFlagsApi] });

    expect((await screen.findByRole('status')).textContent).toBe('Good to see you in the labs!');

    fireEvent.click(screen.getByRole('switch', { name: /labs-stats/ }));

    expect(screen.getByRole('status').textContent).toBe(
      'Good to see you in the labs! Three experiments run right now.',
    );
    expect(featureFlagsApi.getState()).toEqual({
      'labs-greeting': FeatureFlagState.Active,
      'labs-stats': FeatureFlagState.Active,
    });
  });
});
