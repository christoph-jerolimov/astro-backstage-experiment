import { describe, expect, it } from 'vitest';
import { checkTags, countTags, tagNames, tags } from './tags';

describe('checkTags', () => {
  it('accepts a post about Backstage with one plugin and one audience', () => {
    expect(checkTags(['backstage', 'catalog', 'developers'])).toBeUndefined();
    expect(checkTags(['backstage', 'frontend-system', 'users'])).toBeUndefined();
  });

  it('accepts other posts with a topic and an audience, or only an audience', () => {
    expect(checkTags(['astro', 'developers'])).toBeUndefined();
    expect(checkTags(['users'])).toBeUndefined();
  });

  it('wants one audience for every post', () => {
    expect(checkTags(['astro'])).toBe('A post needs one of these tags: users, developers');
    expect(checkTags([])).toBe('A post needs one of these tags: users, developers');
    expect(checkTags(['astro', 'users', 'developers'])).toBe(
      'A post needs one of these tags: users, developers',
    );
  });

  it('wants a plugin for a post about Backstage', () => {
    expect(checkTags(['backstage', 'developers'])).toMatch(
      /needs one of these tags: frontend-system/,
    );
    expect(checkTags(['backstage', 'catalog', 'search', 'developers'])).toMatch(
      /needs one of these tags: frontend-system/,
    );
  });

  it('accepts a post for beginners about Backstage as a whole, without a plugin', () => {
    expect(checkTags(['backstage', 'getting-started', 'users'])).toBeUndefined();
    expect(checkTags(['backstage', 'getting-started', 'catalog', 'users'])).toBeUndefined();
    expect(checkTags(['backstage', 'getting-started', 'catalog', 'search', 'users'])).toMatch(
      /needs one of these tags: frontend-system/,
    );
    expect(checkTags(['backstage', 'getting-started'])).toMatch(
      /needs one of these tags: users, developers/,
    );
  });

  it('wants one audience for a post about Backstage', () => {
    expect(checkTags(['backstage', 'catalog'])).toMatch(
      /needs one of these tags: users, developers/,
    );
    expect(checkTags(['backstage', 'catalog', 'users', 'developers'])).toMatch(
      /needs one of these tags: users, developers/,
    );
  });

  it('wants the tags in the order of the list, without duplicates', () => {
    expect(checkTags(['developers', 'backstage', 'catalog'])).toBe(
      'Tags must be unique and in this order: backstage, catalog, developers',
    );
    expect(checkTags(['astro', 'astro'])).toBe('Tags must be unique and in this order: astro');
  });
});

describe('countTags', () => {
  const post = (...postTags: (keyof typeof tags)[]) => ({ data: { tags: postTags } });

  it('counts the posts of every tag, in the order of the list', () => {
    const posts = [
      post('backstage', 'catalog', 'developers'),
      post('backstage', 'search', 'developers'),
      post('backstage', 'catalog', 'users'),
      post('astro'),
      post(),
    ];
    expect(countTags(posts)).toEqual([
      { tag: 'backstage', count: 3 },
      { tag: 'astro', count: 1 },
      { tag: 'catalog', count: 2 },
      { tag: 'search', count: 1 },
      { tag: 'users', count: 1 },
      { tag: 'developers', count: 2 },
    ]);
  });

  it('leaves out tags without posts', () => {
    expect(countTags([])).toEqual([]);
  });
});

describe('tags', () => {
  it('have a description that is a sentence', () => {
    for (const tag of tagNames) {
      expect(tags[tag]).toMatch(/^[A-Z].*\.$/);
    }
  });
});
