import { SessionState } from '@backstage/frontend-plugin-api';
import { describe, expect, it, vi } from 'vitest';
import { wantsDark } from '../embedded/blogThemeSyncModule';
import { portalEntities } from '../portal/portalCatalog';
import { FakeGithubAuth, githubProfile } from './fakeGithubAuth';
import { germanMessages } from './germanSettings';
import { identity, identityApi, profile } from './settingsSignIn';

describe('the identity of the settings post', () => {
  it('is a user of the catalog, with the team of that user', () => {
    const refs = portalEntities.map(
      (entity) => `${entity.kind.toLowerCase()}:default/${entity.metadata.name}`,
    );
    expect(refs).toContain(identity.userEntityRef);
    for (const ref of identity.ownershipEntityRefs) {
      expect(refs).toContain(ref);
    }

    const user = portalEntities.find((entity) => entity.metadata.name === 'grace');
    expect((user?.spec?.profile as { email: string }).email).toBe(profile.email);
    expect(user?.spec?.memberOf).toEqual(['team-backend']);
  });

  it('has a picture that a browser can show without a request', () => {
    expect(profile.picture).toMatch(/^data:image\/svg\+xml,/);
    expect(decodeURIComponent(profile.picture!)).toContain('<svg');
  });

  it('tells the app about a sign-out, and never ends it', async () => {
    const onSignOut = vi.fn();
    const api = identityApi(onSignOut);
    expect(await api.getBackstageIdentity()).toBe(identity);

    const ended = vi.fn();
    void api.signOut().then(ended);
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(onSignOut).toHaveBeenCalledOnce();
    // The app of Backstage loads its start page when the sign-out ends.
    expect(ended).not.toHaveBeenCalled();
  });
});

describe('the fake GitHub auth API', () => {
  it('tells its listeners about a sign-in and a sign-out', async () => {
    const auth = new FakeGithubAuth();
    const states: SessionState[] = [];
    const subscription = auth.sessionState$().subscribe((state) => states.push(state));

    expect(await auth.getProfile()).toBeUndefined();
    expect(await auth.getAccessToken()).toBe('');

    await auth.signIn();
    expect(await auth.getProfile()).toBe(githubProfile);
    expect(await auth.getAccessToken()).not.toBe('');

    await auth.signOut();
    expect(await auth.getProfile()).toBeUndefined();
    expect(states).toEqual([SessionState.SignedOut, SessionState.SignedIn, SessionState.SignedOut]);

    // A listener that left hears nothing more.
    subscription.unsubscribe();
    expect(subscription.closed).toBe(true);
    await auth.signIn();
    expect(states).toHaveLength(3);
  });
});

describe('the German texts of the settings', () => {
  it('keep the placeholders of the English texts', () => {
    expect(germanMessages['defaultProviderSettings.description']).toContain('{{provider}}');
  });

  it('have a text for every name of a theme', () => {
    for (const name of ['light', 'dark', 'auto'] as const) {
      expect(germanMessages[`themeToggle.names.${name}`]).toBeTruthy();
    }
  });
});

describe('the theme of the blog for a theme of Backstage', () => {
  it('is the chosen theme, or the one of the system', () => {
    expect(wantsDark('dark', false)).toBe(true);
    expect(wantsDark('light', true)).toBe(false);
    expect(wantsDark(undefined, true)).toBe(true);
    expect(wantsDark(undefined, false)).toBe(false);
  });
});
