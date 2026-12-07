/**
 * The tags of the posts, in the order that lists of tags have. Every post says who it is
 * for. A post about Backstage has three tags: `backstage`, the plugin that it is mostly
 * about, and who it is for.
 */
export const tags = {
  backstage: 'Posts about Backstage and its new frontend system.',
  astro: 'Posts about this blog and how it is made with Astro.',
  'getting-started':
    'For people who are new to Backstage: what it is, how it works and what its main plugins do.',

  // The plugin that a post is mostly about.
  'frontend-system':
    'The framework itself: extensions, blueprints and routes that belong to no plugin.',
  app: 'The app plugin: the extensions that every app has, like the navigation, the themes and the sign-in page.',
  'api-docs': 'The API docs plugin: the APIs of the catalog and their definitions.',
  'app-visualizer': 'The app visualizer plugin, which shows the extensions of a running app.',
  auth: 'The auth backend plugin: sign-in providers and sign-in resolvers.',
  catalog: 'The catalog plugin: its list, the pages of entities, their cards and tabs.',
  home: 'The home plugin: the home page and its widgets.',
  kubernetes: 'The Kubernetes plugin: the workloads of an entity on its clusters.',
  notifications:
    'The notifications plugin and the signals plugin: messages for users, pushed to the app.',
  permission: 'The permission plugin: what a viewer may see and do.',
  scaffolder: 'The scaffolder plugin: templates, their forms and tasks.',
  search: 'The search plugin: filters, result types and results.',
  techdocs: 'The TechDocs plugin: the documentation of entities.',
  ui: 'Backstage UI, the component library of Backstage. It is a package and not a plugin.',
  'user-settings':
    'The user settings plugin: the profile, theme, language and feature flags of a user.',

  // Who a post is for.
  users:
    'For technical readers who have not used Backstage yet: what it is, what it does, and what a portal looks like.',
  developers:
    'For people who already build with Backstage: adopters who run and configure an app, plugin authors and maintainers.',
} as const;

export type Tag = keyof typeof tags;

export const tagNames = Object.keys(tags) as [Tag, ...Tag[]];

const audiences: Tag[] = ['users', 'developers'];
const topics: Tag[] = ['backstage', 'astro', 'getting-started'];
const plugins = tagNames.filter((tag) => !audiences.includes(tag) && !topics.includes(tag));

/**
 * Checks the tags of one post. Returns what is wrong with them, or nothing.
 *
 * Every post names one audience, a post about Backstage also one plugin, and tags are in
 * the order of `tags`, without duplicates.
 */
export function checkTags(postTags: readonly Tag[]): string | undefined {
  const sorted = tagNames.filter((tag) => postTags.includes(tag));
  if (sorted.length !== postTags.length || sorted.some((tag, index) => tag !== postTags[index])) {
    return `Tags must be unique and in this order: ${sorted.join(', ')}`;
  }
  if (postTags.includes('backstage')) {
    // The first posts for beginners are about Backstage as a whole, and about no plugin.
    const count = postTags.filter((tag) => plugins.includes(tag)).length;
    if (count > 1 || (count === 0 && !postTags.includes('getting-started'))) {
      return `A post about Backstage needs one of these tags: ${plugins.join(', ')}`;
    }
  }
  if (postTags.filter((tag) => audiences.includes(tag)).length !== 1) {
    return `A post needs one of these tags: ${audiences.join(', ')}`;
  }
  return undefined;
}

/** The tags that posts have, in the order of `tags`, with the number of their posts. */
export function countTags(posts: { data: { tags: readonly Tag[] } }[]) {
  return tagNames
    .map((tag) => ({ tag, count: posts.filter((post) => post.data.tags.includes(tag)).length }))
    .filter(({ count }) => count > 0);
}
