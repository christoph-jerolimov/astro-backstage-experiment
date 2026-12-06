import { describe, expect, it, vi } from 'vitest';
import { createFakeBackend, readToken, tokenFor } from './fakeBackend';

const grace = {
  type: 'user' as const,
  userEntityRef: 'user:default/grace',
  ownershipEntityRefs: ['user:default/grace', 'group:default/team-backend'],
};

describe('tokenFor', () => {
  it('makes a token with three parts that has the user in the middle', () => {
    const token = tokenFor(grace);

    expect(token.split('.')).toHaveLength(3);
    expect(readToken(token)).toEqual(grace);
  });

  it('is not read from something else', () => {
    expect(readToken('not-a-token')).toBeUndefined();
    expect(readToken(`a.${btoa('{"sub":1}')}.c`)).toBeUndefined();
  });
});

describe('createFakeBackend', () => {
  const url = 'http://localhost/api/my-work/me';

  it('answers with the user of the token', async () => {
    const onRequest = vi.fn();
    const backend = createFakeBackend(onRequest);

    const response = await backend(url, {
      headers: { Authorization: `Bearer ${tokenFor(grace)}` },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      userEntityRef: 'user:default/grace',
      ownershipEntityRefs: ['user:default/grace', 'group:default/team-backend'],
    });
    expect(onRequest).toHaveBeenCalledWith({
      method: 'GET',
      path: '/api/my-work/me',
      authorization: `Bearer ${tokenFor(grace)}`,
      status: 200,
    });
  });

  it('refuses a request without a token of a user', async () => {
    const onRequest = vi.fn();
    const backend = createFakeBackend(onRequest);

    expect((await backend(url)).status).toBe(401);
    expect((await backend(url, { headers: { Authorization: 'Bearer nothing' } })).status).toBe(401);
    expect(onRequest).toHaveBeenLastCalledWith(
      expect.objectContaining({ authorization: 'Bearer nothing', status: 401 }),
    );
  });

  it('has no other routes', async () => {
    const backend = createFakeBackend(() => {});

    expect((await backend('http://localhost/api/catalog/entities')).status).toBe(404);
  });
});
