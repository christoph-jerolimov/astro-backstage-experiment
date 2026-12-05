import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { groupPosts, neighborsOf, sectionId, sections, type Section } from './series';

const posts = (...ids: string[]) => ids.map((id) => ({ id }));

const two: Section[] = [
  { title: 'First steps', posts: ['a', 'b'] },
  { title: 'More: the rest!', posts: ['c'] },
];

describe('sections', () => {
  it('has every post of the blog in exactly one section', () => {
    const files = readdirSync('src/content/blog').map((file) => file.replace(/\.mdx?$/, ''));

    expect(groupPosts(posts(...files)).flatMap((group) => group.posts)).toHaveLength(files.length);
  });

  it('has a different ID for every section', () => {
    const ids = sections.map(sectionId);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('sectionId', () => {
  it('makes an ID for a link from the title', () => {
    expect(two.map(sectionId)).toEqual(['first-steps', 'more-the-rest']);
  });
});

describe('groupPosts', () => {
  it('sorts the posts into the sections, in the order of the sections', () => {
    expect(groupPosts(posts('c', 'b', 'a'), two)).toEqual([
      { section: two[0], posts: posts('a', 'b') },
      { section: two[1], posts: posts('c') },
    ]);
  });

  it('throws for a post that is in no section', () => {
    expect(() => groupPosts(posts('a', 'b', 'c', 'd'), two)).toThrow(
      'Add these posts to a section in src/series.ts: d',
    );
  });

  it('throws for a section with an ID that is not a post', () => {
    expect(() => groupPosts(posts('a', 'c'), two)).toThrow(
      "The section 'First steps' lists 'b', which is not a post",
    );
  });

  it('throws for a post in two sections', () => {
    const twice = [...two, { title: 'Again', posts: ['a'] }];

    expect(() => groupPosts(posts('a', 'b', 'c'), twice)).toThrow(
      "The post 'a' is in more than one section",
    );
  });
});

describe('neighborsOf', () => {
  const all = posts('a', 'b', 'c');

  it('has no previous post for the first one', () => {
    expect(neighborsOf('a', all, two)).toEqual({ section: two[0], next: { id: 'b' } });
  });

  it('goes on in the next section', () => {
    expect(neighborsOf('b', all, two)).toEqual({
      section: two[0],
      previous: { id: 'a' },
      next: { id: 'c' },
    });
  });

  it('has no next post for the last one', () => {
    expect(neighborsOf('c', all, two)).toEqual({ section: two[1], previous: { id: 'b' } });
  });

  it('throws for an ID that is not a post', () => {
    expect(() => neighborsOf('x', all, two)).toThrow("'x' is not a post");
  });
});
