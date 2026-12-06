import type { Shift } from './api';

/** A request that reached the backend, and the status of its answer. */
export interface SeenRequest {
  method: string;
  path: string;
  status: number;
}

export const shifts: Shift[] = [
  { team: 'group:default/team-web', person: 'Ada Lovelace', until: 'Friday' },
  { team: 'group:default/team-backend', person: 'Grace Hopper', until: 'Monday' },
];

export interface OnCallBackendOptions {
  /** A backend that is down answers every request with the status 503. */
  down: boolean;
  onRequest: (request: SeenRequest) => void;
}

/**
 * The backend of the `on-call` plugin, as a function with the signature of `fetch`. The
 * blog has no backend, so the fetch API of the app calls this function and not the network.
 */
export function createOnCallBackend({ down, onRequest }: OnCallBackendOptions): typeof fetch {
  return async (input, init) => {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);

    let response: Response;
    if (down) {
      response = Response.json({ error: { name: 'ServiceUnavailableError' } }, { status: 503 });
    } else if (request.method === 'GET' && pathname === '/api/on-call/shifts') {
      response = Response.json({ items: shifts });
    } else {
      response = Response.json({ error: { name: 'NotFoundError' } }, { status: 404 });
    }
    onRequest({ method: request.method, path: pathname, status: response.status });
    return response;
  };
}
