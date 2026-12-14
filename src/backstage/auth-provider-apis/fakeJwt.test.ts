import { describe, expect, it } from 'vitest';
import { createFakeJwt, readClaims } from './fakeJwt';

describe('createFakeJwt', () => {
  it('creates a token with three parts, and reads its claims again', () => {
    const claims = { sub: '1234', email: 'grace@example.com', ent: ['group:default/team-a'] };
    const token = createFakeJwt(claims);

    expect(token.split('.')).toHaveLength(3);
    expect(token).toMatch(/^[\w-]+\.[\w-]+\.fake-signature$/);
    expect(readClaims(token)).toEqual(claims);
  });
});
