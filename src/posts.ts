/** Sorts posts by their date, the newest first. Posts of the same date keep their order. */
export function newestFirst<TPost extends { data: { pubDate: Date } }>(posts: TPost[]): TPost[] {
  return [...posts].sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** The number of posts that the home page shows large, and the number in its list below. */
export const HERO_POSTS = 3;
export const MORE_POSTS = 10;
