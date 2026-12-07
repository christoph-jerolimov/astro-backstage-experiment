import { coreApis } from '@backstage/frontend-plugin-api';
import { mockApis, renderInTestApp } from '@backstage/frontend-test-utils';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { deployApiRef, FakeDeployBackend } from './deployApi';
import { DeployPage } from './deployPlugin';

/** Renders the tab with a backend, and with mock APIs that keep what the tab posts. */
function renderTab(options: { down: boolean }) {
  const backend = new FakeDeployBackend();
  backend.setDown(options.down);
  const toastApi = mockApis.toast();
  const errorApi = mockApis.error({ collect: true });

  renderInTestApp(<DeployPage />, {
    apis: [
      [deployApiRef, backend],
      [coreApis.toast, toastApi],
      [coreApis.error, errorApi],
    ],
  });
  return { backend, toastApi, errorApi };
}

/** The errors that the tab posted: the message, and if the tab showed it itself. */
const posted = (errorApi: ReturnType<typeof mockApis.error>) =>
  errorApi
    .getErrors()
    .map(({ error, context }) => `${error.message}${context?.hidden ? ' (hidden)' : ''}`);

describe('the services tab of the deploy plugin', () => {
  it('shows a failed request in the page, and reports it as hidden', async () => {
    const { toastApi, errorApi } = renderTab({ down: true });

    expect(await screen.findByText('The services are not available')).toBeTruthy();
    expect(screen.getByText('503 Service Unavailable')).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'Services' })).toBeNull();
    expect(posted(errorApi)).toEqual(['503 Service Unavailable (hidden)']);
    expect(toastApi.getToasts()).toEqual([]);
  });

  it('loads again with the button of the error', async () => {
    const { backend } = renderTab({ down: true });
    await screen.findByText('The services are not available');

    backend.setDown(false);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('list', { name: 'Services' })).toBeTruthy();
    expect(screen.queryByText('The services are not available')).toBeNull();
  });

  it('answers a deployment with a toast that goes away', async () => {
    const { toastApi, errorApi } = renderTab({ down: false });

    fireEvent.click(await screen.findByRole('button', { name: 'Deploy Shop API' }));

    await waitFor(() => expect(toastApi.getToasts()).toHaveLength(1));
    expect(toastApi.getToasts()[0]).toEqual({
      title: 'Shop API is deployed',
      description: 'Version 43 is in production.',
      status: 'success',
      timeout: 8000,
    });
    expect(await screen.findByText('Version 43')).toBeTruthy();
    expect(posted(errorApi)).toEqual([]);
  });

  it('answers a failed deployment with a toast that stays', async () => {
    const { backend, toastApi, errorApi } = renderTab({ down: false });
    const button = await screen.findByRole('button', { name: 'Deploy Shop API' });

    backend.setDown(true);
    fireEvent.click(button);

    await waitFor(() => expect(toastApi.getToasts()).toHaveLength(1));
    expect(toastApi.getToasts()[0]).toEqual({
      title: 'Shop API was not deployed',
      description: '503 Service Unavailable',
      status: 'danger',
    });
    expect(posted(errorApi)).toEqual(['503 Service Unavailable (hidden)']);
    expect(errorApi.getErrors()[0].context).toEqual({ hidden: true });
  });

  it('gives the failure of a background task to the error API, for the app to show', async () => {
    const { backend, errorApi } = renderTab({ down: false });
    const button = await screen.findByRole('button', { name: 'Sync with the catalog' });

    backend.setDown(true);
    fireEvent.click(button);

    const { error, context } = await errorApi.waitForError(/The sync failed/);
    expect(error.message).toBe('The sync failed: 503 Service Unavailable');
    expect(context?.hidden).toBeFalsy();
  });
});

describe('the backend of the post', () => {
  it('counts the versions up, and starts a service without a release at 1', async () => {
    const backend = new FakeDeployBackend();

    expect(await backend.deploy('shop-api')).toBe(43);
    expect(await backend.deploy('invoice-worker')).toBe(1);
    const services = await backend.listServices();
    expect(services.map((service) => service.lastRelease?.version)).toEqual([43, 128, 1]);
  });

  it('fails every request while it is down, and tells its listeners about the switch', async () => {
    const backend = new FakeDeployBackend();
    let changes = 0;
    backend.subscribe(() => (changes += 1));

    backend.setDown(true);

    expect(backend.isDown()).toBe(true);
    expect(changes).toBe(1);
    await expect(backend.listServices()).rejects.toThrow('503 Service Unavailable');
    await expect(backend.deploy('shop-api')).rejects.toThrow('503 Service Unavailable');
    await expect(backend.sync()).rejects.toThrow('503 Service Unavailable');
  });
});
