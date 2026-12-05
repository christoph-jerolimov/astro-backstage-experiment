import { describe, expect, it } from 'vitest';
import { withBase } from './paths';

describe('withBase', () => {
  it('keeps paths unchanged when the site is served from the root', () => {
    expect(withBase('/blog/hello/', '/')).toBe('/blog/hello/');
  });

  it('prefixes paths with the base path', () => {
    expect(withBase('/blog/hello/', '/my-repo')).toBe('/my-repo/blog/hello/');
    expect(withBase('blog/hello/', '/my-repo/')).toBe('/my-repo/blog/hello/');
  });

  it('links to the home page', () => {
    expect(withBase('/', '/my-repo')).toBe('/my-repo/');
  });
});
