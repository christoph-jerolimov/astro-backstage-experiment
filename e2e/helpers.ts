import { readdirSync } from 'node:fs';
import { expect, type Locator, type Page, type Request } from '@playwright/test';

const posts = readdirSync(new URL('../src/content/blog', import.meta.url))
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => file.replace(/\.mdx?$/, ''))
  .sort();

/**
 * The home page, the list of all posts, the tutorials page, pages of tags and every post.
 * New posts are picked up automatically.
 */
export const pages = [
  { name: 'home', path: '/' },
  { name: 'blog', path: '/blog/' },
  { name: 'tutorials', path: '/tutorials/' },
  // Two of the pages of tags: one of a plugin, and one of an audience.
  { name: 'tag-catalog', path: '/tags/catalog/' },
  { name: 'tag-users', path: '/tags/users/' },
  ...posts.map((id) => ({ name: `blog-${id}`, path: `/blog/${id}/` })),
];

/** Waits until all React components on the page are interactive. */
export async function hydrated(page: Page) {
  // Components with `client:visible` are only hydrated once they are scrolled into view.
  for (const island of await page.locator('astro-island').all()) {
    await island.scrollIntoViewIfNeeded();
  }
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

interface WatchedRequests {
  /** The requests to the site that have no answer so far. */
  pending: Set<Request>;
  /** Counts every start and every end of a request to the site. */
  events: number;
}

const watchedRequests = new WeakMap<Page, WatchedRequests>();

/**
 * Watches the requests of a page to the site: the apps load the code of their pages and
 * cards in parts, when they need it. Call it before `goto` to see all requests of a page.
 */
export function watchRequests(page: Page): WatchedRequests {
  let watched = watchedRequests.get(page);
  if (!watched) {
    const state: WatchedRequests = { pending: new Set(), events: 0 };
    // Links and pictures of the example data lead to other hosts, they are not waited for.
    // Before the first page is there, the page has no address: that request counts too.
    const ofSite = (request: Request) => {
      const address = page.url();
      return (
        !address.startsWith('http') || new URL(request.url()).origin === new URL(address).origin
      );
    };
    page.on('request', (request) => {
      if (!ofSite(request)) return;
      state.pending.add(request);
      state.events += 1;
    });
    const done = (request: Request) => {
      if (!ofSite(request)) return;
      state.pending.delete(request);
      state.events += 1;
    };
    page.on('requestfinished', done);
    page.on('requestfailed', done);
    watchedRequests.set(page, state);
    watched = state;
  }
  return watched;
}

/** How long an app has to be quiet before it counts as loaded. */
const QUIET_MS = 500;

/**
 * Resolves in the page, when the element was quiet: none of its nodes and texts changed and
 * it kept its size for half a second, and the page had nothing left to do after that.
 *
 * The time is measured in the page, with a timer and an idle callback. On a slow machine a
 * page can be busy for longer than half a second without a change, for example while it
 * runs the code of a card that just arrived. A timer of the page waits for that work, and
 * the idle callback comes after the rendering that the work has queued. A clock of the test
 * would not notice, and call a page loaded that is in the middle of it.
 */
function quiet(element: Locator) {
  return element.evaluate(
    (node, quietMs) =>
      new Promise<void>((resolve) => {
        let changes = 0;
        const mutations = new MutationObserver(() => (changes += 1));
        mutations.observe(node, { subtree: true, childList: true, characterData: true });
        const sizes = new ResizeObserver(() => (changes += 1));
        sizes.observe(node);
        const wait = () => {
          const before = changes;
          setTimeout(
            () =>
              requestIdleCallback(
                () => {
                  if (changes !== before) return wait();
                  mutations.disconnect();
                  sizes.disconnect();
                  resolve();
                },
                // A page that is never idle is not waited for forever.
                { timeout: 4 * quietMs },
              ),
            quietMs,
          );
        };
        wait();
      }),
    QUIET_MS,
  );
}

/**
 * Waits until an app has loaded what it shows. Pages of the catalog load in steps: the
 * entity, then the content of the page, then the code of every card. The app is loaded when
 * it was quiet, and no request to the site started, ended or is on its way in that time.
 */
async function settled(page: Page, element: Locator) {
  const watched = watchRequests(page);
  await expect(async () => {
    const events = watched.events;
    await quiet(element);
    expect(watched.pending.size).toBe(0);
    expect(watched.events).toBe(events);
  }).toPass({ intervals: [0] });
}

/** Waits until all embedded Backstage apps on the page show the page they start with. */
export async function backstageAppsLoaded(page: Page) {
  await hydrated(page);
  const apps = page.locator('[data-backstage-app]');
  for (const app of await apps.all()) {
    await app.scrollIntoViewIfNeeded();
    // Every page of an app has a title, and the app shows a progress bar while it loads. The
    // page of the home plugin has no header, its content is an article.
    await expect(app.locator('h1, article').first()).toBeVisible();
    await settled(page, app);
    await expect(app.getByRole('progressbar')).toHaveCount(0);
  }
}
