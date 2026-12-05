import { describe, expect, it } from 'vitest';
import { createNameIdentity } from './nameSignInModule';

describe('createNameIdentity', () => {
  it('describes the user with the given name', async () => {
    const identity = createNameIdentity('  Ada Lovelace ');

    expect(await identity.getProfileInfo()).toEqual({ displayName: 'Ada Lovelace' });
    expect(await identity.getBackstageIdentity()).toEqual({
      type: 'user',
      userEntityRef: 'user:default/ada-lovelace',
      ownershipEntityRefs: ['user:default/ada-lovelace'],
    });
    expect(await identity.getCredentials()).toEqual({});
  });

  it('falls back to a guest without a name', async () => {
    const identity = createNameIdentity('   ');

    expect(await identity.getProfileInfo()).toEqual({ displayName: 'Guest' });
    expect((await identity.getBackstageIdentity()).userEntityRef).toBe('user:default/guest');
  });
});
