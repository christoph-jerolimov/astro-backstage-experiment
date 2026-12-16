import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sections } from './series';
import { utilityApiOf, utilityApis, utilityApisOf } from './utility-apis';

describe('utilityApis', () => {
  it('has a post for every API, and every post once', () => {
    const posts = utilityApis.map((api) => api.post);

    expect(new Set(posts).size).toBe(posts.length);
    for (const post of posts) {
      expect(existsSync(`src/content/blog/${post}.mdx`), post).toBe(true);
    }
  });

  it('has the posts of the APIs in the sections of the series', () => {
    const inSections = sections.flatMap((section) => section.posts);

    expect(utilityApis.filter((api) => !inSections.includes(api.post))).toEqual([]);
  });

  it('has unique names and IDs for the API refs', () => {
    const refs = utilityApis.flatMap((api) => api.refs);

    expect(new Set(refs.map((ref) => ref.name)).size).toBe(refs.length);
    expect(new Set(refs.map((ref) => ref.id)).size).toBe(refs.length);
  });

  it('links to pages and files, not to other sites', () => {
    for (const api of utilityApis) {
      expect(api.source).toMatch(/^(packages|plugins)\/.+\.ts$/);
      expect(api.typeDocs ?? 'types/x.html').toMatch(/^(types|interfaces)\/.+\.html$/);
      expect(api.docs?.path ?? '').not.toMatch(/^(https?:|\/)/);
      for (const ref of api.refs) {
        expect(ref.docs ?? 'variables/x.html').toMatch(/^variables\/.+\.html$/);
      }
    }
  });

  it('finds the APIs of a post and of a group', () => {
    expect(utilityApiOf('config-api').refs[0]).toMatchObject({
      name: 'coreApis.config',
      alias: 'configApiRef',
      id: 'core.config',
    });
    expect(() => utilityApiOf('hello-world')).toThrow("'hello-world' is not a post");
    expect(utilityApisOf('internal').map((api) => api.type)).toEqual([
      'AppLifecycleApi',
      'OAuthRequestApi',
      'PluginHeaderActionsApi',
      'PluginWrapperApi',
      'SwappableComponentsApi',
    ]);
    expect(utilityApiOf('auth-provider-apis').refs).toHaveLength(11);
  });
});
