export interface Section {
  title: string;
  /** The IDs of the posts of the section, in the order to read them. */
  posts: string[];
}

/**
 * All posts of the blog, in sections and in the order to read them. The tutorials page shows
 * the sections, a post links to its section and to the posts before and after it.
 *
 * Every post has to be in this list, the build fails for one that is missing.
 */
export const sections: Section[] = [
  {
    title: 'A blog with Astro, React and Backstage',
    posts: [
      'hello-world',
      'formatted-source-code',
      'interactive-counter',
      'temperature-converter',
      'inline-backstage-apps',
      'backstage-apps',
    ],
  },
  {
    title: 'Getting started with Backstage',
    posts: [
      'what-is-backstage',
      'how-backstage-works',
      'software-catalog',
      'backstage-search',
      'home-page',
      'software-templates',
      'notifications-and-signals',
      'template-notifications',
      'techdocs',
      'sign-in-and-identity',
      'permissions-for-users',
      'app-config',
      'feature-flags',
      'api-docs',
      'kubernetes',
      'user-settings',
      'teams-and-people',
      'registering-a-service',
      'catalog-graph',
    ],
  },
  {
    title: 'Start of the series',
    posts: ['extension-blueprints'],
  },
  {
    title: 'Blueprints for plugins',
    posts: [
      'page-blueprint',
      'sub-page-blueprint',
      'plugin-header-action-blueprint',
      'plugin-wrapper-blueprint',
      'api-blueprint',
      'app-root-element-blueprint',
    ],
  },
  {
    title: 'Blueprints for the app',
    posts: [
      'nav-content-blueprint',
      'app-root-wrapper-blueprint',
      'swappable-component-blueprint',
      'theme-blueprint',
      'icon-bundle-blueprint',
      'translation-blueprint',
      'sign-in-page-blueprint',
      'analytics-implementation-blueprint',
    ],
  },
  {
    title: 'Blueprints of the catalog',
    posts: [
      'entity-card-blueprint',
      'entity-content-blueprint',
      'entity-content-layout-blueprint',
      'entity-header-layout-blueprint',
      'entity-header-blueprint',
      'entity-context-menu-item-blueprint',
      'entity-icon-link-blueprint',
      'catalog-filter-blueprint',
      'catalog-export-config-blueprint',
    ],
  },
  {
    title: 'Blueprints of the search',
    posts: [
      'search-result-list-item-blueprint',
      'search-filter-result-type-blueprint',
      'search-filter-blueprint',
    ],
  },
  {
    title: 'Blueprints of the home page',
    posts: ['home-page-widget-blueprint', 'home-page-layout-blueprint'],
  },
  {
    title: 'Blueprints of the scaffolder',
    posts: [
      'form-field-blueprint',
      'form-decorator-blueprint',
      'scaffolder-template-filter-blueprint',
      'scaffolder-template-outputs-blueprint',
    ],
  },
  {
    title: 'Blueprints of TechDocs',
    posts: ['addon-blueprint'],
  },
  {
    title: 'Your own blueprints',
    posts: ['custom-extension-blueprint', 'header-item-blueprint'],
  },
  {
    title: 'Extensions without a blueprint',
    posts: [
      'app-skeleton',
      'app-extension',
      'app-root-extension',
      'app-layout-extension',
      'app-nav-extension',
      'app-routes-extension',
      'techdocs-empty-state',
    ],
  },
  {
    title: 'Single extensions of plugins',
    posts: [
      'catalog-page',
      'catalog-entity-page',
      'scaffolder-templates-page',
      'techdocs-reader-page',
    ],
  },
  {
    title: 'The tools around the extensions',
    posts: ['app-visualizer', 'app-extensions-config'],
  },
  {
    title: 'Routes and conditions',
    posts: ['route-bindings', 'conditional-extensions', 'permissions'],
  },
  {
    title: 'Routes and titles of pages',
    posts: ['routes-and-sub-routes', 'entity-content-routes', 'translated-titles'],
  },
  {
    title: 'Guides for plugin developers',
    posts: [
      'developing-plugins',
      'user-identity',
      'changing-a-plugin',
      'your-first-plugin',
      'testing-a-plugin',
      'migrating-a-plugin',
      'plugin-config',
      'plugin-errors',
      'extensible-plugin',
      'publishing-a-plugin',
    ],
  },
  {
    title: 'Start of the series about utility APIs',
    posts: ['utility-apis'],
  },
  {
    title: 'Core utility APIs',
    posts: [
      'analytics-api',
      'app-history-api',
      'app-language-api',
      'app-theme-api',
      'app-tree-api',
      'config-api',
      'dialog-api',
      'discovery-api',
      'error-api',
      'feature-flags-api',
      'fetch-api',
      'icons-api',
      'identity-api',
      'route-resolution-api',
      'storage-api',
      'toast-api',
      'translation-api',
      'alert-api',
    ],
  },
  {
    title: 'Core utility APIs for framework integrations',
    posts: [
      'app-lifecycle-api',
      'oauth-request-api',
      'plugin-header-actions-api',
      'plugin-wrapper-api',
      'swappable-components-api',
    ],
  },
  {
    title: 'Utility APIs for authentication and source control',
    posts: ['auth-provider-apis', 'scm-auth-api', 'scm-integrations-api'],
  },
  {
    title: 'Utility APIs of the catalog',
    posts: [
      'catalog-api',
      'entity-presentation-api',
      'starred-entities-api',
      'catalog-graph-api',
      'catalog-import-api',
      'catalog-unprocessed-entities-api',
    ],
  },
  {
    title: 'Utility APIs of Kubernetes',
    posts: [
      'kubernetes-api',
      'kubernetes-proxy-api',
      'kubernetes-cluster-link-formatter-api',
      'kubernetes-auth-providers-api',
    ],
  },
  {
    title: 'Utility APIs of the scaffolder',
    posts: ['scaffolder-api', 'scaffolder-form-fields-api', 'scaffolder-form-decorators-api'],
  },
  {
    title: 'Utility APIs of TechDocs',
    posts: ['techdocs-api', 'techdocs-storage-api'],
  },
  {
    title: 'Utility APIs of other plugins',
    posts: [
      'api-docs-config-api',
      'config-schema-api',
      'dev-tools-api',
      'visits-api',
      'notifications-api',
      'signal-api',
      'permission-api',
      'search-api',
    ],
  },
  {
    title: 'Backstage UI',
    posts: ['backstage-ui-layout', 'backstage-ui-forms', 'backstage-ui-data'],
  },
];

/** The ID of the heading of a section on the tutorials page. */
export function sectionId(section: Section): string {
  return section.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface SectionOf<TPost> {
  section: Section;
  posts: TPost[];
}

/**
 * Sorts posts into the sections. Throws for a post that is in no section or in two, and for
 * an ID of a section without a post, so that a new post can't be forgotten.
 */
export function groupPosts<TPost extends { id: string }>(
  posts: TPost[],
  into: Section[] = sections,
): SectionOf<TPost>[] {
  const byId = new Map(posts.map((post) => [post.id, post]));
  const seen = new Set<string>();

  const grouped = into.map((section) => ({
    section,
    posts: section.posts.map((id) => {
      const post = byId.get(id);
      if (!post) {
        throw new Error(`The section '${section.title}' lists '${id}', which is not a post`);
      }
      if (seen.has(id)) {
        throw new Error(`The post '${id}' is in more than one section`);
      }
      seen.add(id);
      return post;
    }),
  }));

  const missing = posts.filter((post) => !seen.has(post.id)).map((post) => post.id);
  if (missing.length > 0) {
    throw new Error(`Add these posts to a section in src/series.ts: ${missing.join(', ')}`);
  }
  return grouped;
}

export interface Neighbors<TPost> {
  section: Section;
  /** The post to read before this one. */
  previous?: TPost;
  /** The post to read after this one. */
  next?: TPost;
}

/** The section of a post and the posts around it, in the order to read them. */
export function neighborsOf<TPost extends { id: string }>(
  id: string,
  posts: TPost[],
  into: Section[] = sections,
): Neighbors<TPost> {
  const grouped = groupPosts(posts, into);
  const ordered = grouped.flatMap((group) => group.posts);
  const index = ordered.findIndex((post) => post.id === id);
  const group = grouped.find((candidate) => candidate.section.posts.includes(id));
  if (index === -1 || !group) {
    throw new Error(`'${id}' is not a post`);
  }
  return { section: group.section, previous: ordered[index - 1], next: ordered[index + 1] };
}
