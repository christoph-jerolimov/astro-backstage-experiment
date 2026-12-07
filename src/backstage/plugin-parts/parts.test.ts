import { describe, expect, it } from 'vitest';
import { disabledExtensions, parts } from './parts';
import { createReleasesApi, releases } from './releasesApi';
import { releasesPlugin } from './releasesPlugin';

describe('the parts of the releases plugin', () => {
  it('lists extensions that the plugin has', () => {
    for (const part of parts) {
      // Throws for an ID that is not an extension of the plugin.
      expect(releasesPlugin.getExtension(part.id as never), part.id).toBeDefined();
    }
  });

  it('names the kind of the blueprint in every ID', () => {
    const kinds = parts.map((part) => part.id.split(':')[0]);

    expect(kinds).toEqual(['page', 'entity-card', 'entity-content', 'app-root-element', 'api']);
    expect(parts.map((part) => part.blueprint)).toEqual([
      'PageBlueprint',
      'EntityCardBlueprint',
      'EntityContentBlueprint',
      'AppRootElementBlueprint',
      'ApiBlueprint',
    ]);
  });

  it('needs no entry of app.extensions when everything is on', () => {
    expect(disabledExtensions(new Set())).toEqual([]);
  });

  it('turns extensions off in the order of the list', () => {
    const disabled = new Set(['app-root-element:releases/freeze', 'page:releases']);

    expect(disabledExtensions(disabled)).toEqual([
      { 'page:releases': false },
      { 'app-root-element:releases/freeze': false },
    ]);
  });

  it('never turns off the API, and knows no other IDs', () => {
    expect(disabledExtensions(new Set(['api:releases', 'page:catalog']))).toEqual([]);
  });
});

describe('the releases API', () => {
  it('has the releases of one component, the newest first', () => {
    const api = createReleasesApi();

    expect(api.getReleases()).toBe(releases);
    expect(api.getReleasesOf('shop-api').map((release) => release.version)).toEqual(['v42', 'v41']);
    expect(api.getReleasesOf('team-web')).toEqual([]);
  });

  it('has a freeze by default, and none when it is created without', () => {
    expect(createReleasesApi().getFreeze()).toBe('Monday');
    expect(createReleasesApi({}).getFreeze()).toBeUndefined();
  });
});
