import { describe, expect, it } from 'vitest';
import { newestFirst } from './posts';

const post = (id: string, date: string) => ({ id, data: { pubDate: new Date(date) } });

describe('newestFirst', () => {
  it('sorts the posts by date, the newest first', () => {
    const posts = [
      post('a', '2026-12-01'),
      post('c', '2026-12-03T10:00:00Z'),
      post('b', '2026-12-03T09:30:00Z'),
    ];

    expect(newestFirst(posts).map(({ id }) => id)).toEqual(['c', 'b', 'a']);
  });

  it('does not change the list it gets', () => {
    const posts = [post('a', '2026-12-01'), post('b', '2026-12-02')];

    newestFirst(posts);

    expect(posts.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});
