import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { OnCallClient } from '../first-plugin/api';

/** The client with a fetch API that works as the one of an app, on top of a fake `fetch`. */
function clientFor(answer: Response) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => answer);
  const client = new OnCallClient({
    fetchApi: mockApis.fetch({
      baseImplementation: fetch,
      // Makes a URL of `plugin://on-call`, as the fetch API of an app does.
      resolvePluginProtocol: {
        discoveryApi: mockApis.discovery({ baseUrl: 'https://portal.example.com' }),
      },
    }),
  });
  return { client, fetch };
}

describe('OnCallClient', () => {
  it('asks the backend of the plugin for the shifts', async () => {
    const shifts = [{ team: 'group:default/team-web', person: 'Ada Lovelace', until: 'Friday' }];
    const { client, fetch } = clientFor(Response.json({ items: shifts }));

    await expect(client.getShifts()).resolves.toEqual(shifts);

    expect(fetch).toHaveBeenCalledTimes(1);
    const request = new Request(...fetch.mock.calls[0]);
    expect(request.url).toBe('https://portal.example.com/api/on-call/shifts');
  });

  it('throws when the backend does not answer with a success', async () => {
    const { client } = clientFor(new Response('down', { status: 503 }));

    await expect(client.getShifts()).rejects.toThrow('The backend answered with the status 503');
  });
});
