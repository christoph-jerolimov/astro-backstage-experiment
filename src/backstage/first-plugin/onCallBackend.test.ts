import { describe, expect, it } from 'vitest';
import { OnCallClient } from './api';
import { createOnCallBackend, shifts, type SeenRequest } from './onCallBackend';

/** A fetch API that resolves `plugin://` as the one of an app does. */
function fetchApiFor(backend: typeof fetch) {
  return {
    fetch: ((input: RequestInfo | URL, init?: RequestInit) =>
      backend(
        String(input).replace(/^plugin:\/\/([^/]+)/, 'http://localhost:7007/api/$1'),
        init,
      )) as typeof fetch,
  };
}

describe('the client and the backend of the on-call plugin', () => {
  it('gets the shifts from the backend', async () => {
    const seen: SeenRequest[] = [];
    const backend = createOnCallBackend({ down: false, onRequest: (r) => seen.push(r) });
    const client = new OnCallClient({ fetchApi: fetchApiFor(backend) });

    await expect(client.getShifts()).resolves.toEqual(shifts);
    expect(seen).toEqual([{ method: 'GET', path: '/api/on-call/shifts', status: 200 }]);
  });

  it('throws with the status when the backend is down', async () => {
    const seen: SeenRequest[] = [];
    const backend = createOnCallBackend({ down: true, onRequest: (r) => seen.push(r) });
    const client = new OnCallClient({ fetchApi: fetchApiFor(backend) });

    await expect(client.getShifts()).rejects.toThrow('The backend answered with the status 503');
    expect(seen).toEqual([{ method: 'GET', path: '/api/on-call/shifts', status: 503 }]);
  });

  it('has no other routes', async () => {
    const backend = createOnCallBackend({ down: false, onRequest: () => {} });

    expect((await backend('http://localhost:7007/api/on-call/people')).status).toBe(404);
    expect(
      (await backend('http://localhost:7007/api/on-call/shifts', { method: 'POST' })).status,
    ).toBe(404);
  });
});
