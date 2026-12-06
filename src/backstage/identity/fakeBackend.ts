import type { BackstageUserIdentity } from '@backstage/frontend-plugin-api';

/** A request that reached the backend, with what the backend made of its token. */
export interface SeenRequest {
  method: string;
  path: string;
  /** The `Authorization` header, as it arrived. */
  authorization?: string;
  status: number;
}

const base64Url = (text: string) =>
  btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64Url = (text: string) => atob(text.replace(/-/g, '+').replace(/_/g, '/'));

/**
 * A token with the shape of the ones that the auth backend signs: three parts, the one in
 * the middle has the user. This one has no signature that anybody could check.
 */
export function tokenFor(identity: BackstageUserIdentity): string {
  const header = { typ: 'vnd.backstage.user', alg: 'none' };
  const payload = { sub: identity.userEntityRef, ent: identity.ownershipEntityRefs };
  return [JSON.stringify(header), JSON.stringify(payload), 'no-signature'].map(base64Url).join('.');
}

/** What a backend reads from a token, after it checked the signature. */
export function readToken(token: string): BackstageUserIdentity | undefined {
  try {
    const { sub, ent } = JSON.parse(fromBase64Url(token.split('.')[1]));
    if (typeof sub !== 'string' || !Array.isArray(ent)) return undefined;
    return { type: 'user', userEntityRef: sub, ownershipEntityRefs: ent };
  } catch {
    return undefined;
  }
}

/**
 * The backend of the `my-work` plugin, as a function with the signature of `fetch`. It has
 * one route, and it answers only to requests with the token of a user.
 */
export function createFakeBackend(onRequest: (request: SeenRequest) => void): typeof fetch {
  return async (input, init) => {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);
    const authorization = request.headers.get('authorization') ?? undefined;
    const user = authorization?.startsWith('Bearer ')
      ? readToken(authorization.slice('Bearer '.length))
      : undefined;

    let response: Response;
    if (pathname !== '/api/my-work/me') {
      response = Response.json({ error: { name: 'NotFoundError' } }, { status: 404 });
    } else if (!user) {
      response = Response.json({ error: { name: 'AuthenticationError' } }, { status: 401 });
    } else {
      response = Response.json({
        userEntityRef: user.userEntityRef,
        ownershipEntityRefs: user.ownershipEntityRefs,
      });
    }
    onRequest({ method: request.method, path: pathname, authorization, status: response.status });
    return response;
  };
}
