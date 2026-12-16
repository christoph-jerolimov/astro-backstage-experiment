# Astro Backstage Experiment 🧪

An experimental blog built with [Astro](https://astro.build), [Backstage](https://backstage.io),
[MDX](https://mdxjs.com), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com),
[TypeScript](https://www.typescriptlang.org) and [Playwright](https://playwright.dev).

## Commands

| Command            | Action                                                      |
| :----------------- | :---------------------------------------------------------- |
| `npm install`      | Install dependencies                                        |
| `npm run dev`      | Start the dev server at `localhost:4321`                    |
| `npm run format`   | Format all files with Prettier                              |
| `npm run check`    | Type-check all Astro and TypeScript files                   |
| `npm test`         | Run the unit tests with Vitest                              |
| `npm run test:e2e` | Build the site and run the end-to-end tests with Playwright |
| `npm run build`    | Build the static site to `./dist/`                          |
| `npm run preview`  | Preview the build locally                                   |

`npm run test:e2e:update` runs the end-to-end tests and updates the screenshots.

The end-to-end tests need a browser, install it once with `npx playwright install chromium`.

## Light and dark theme

The site follows the light or dark preference of the system. The button in the header
switches the theme, this choice is stored in the browser and wins over the system
preference from then on.

The theme is a `dark` class on the `<html>` element, set by a small inline script in
`src/layouts/Layout.astro` before the first paint. Style the dark theme with the `dark:`
variant of Tailwind CSS, for example `class="text-slate-900 dark:text-slate-100"`. Code
blocks are highlighted with the two Shiki themes from `src/code-themes.ts`.

The embedded Backstage apps use the light or dark theme of Backstage to match. Backstage
stores its theme under the same `localStorage` key (`theme`) and with the same values as
the blog, and the theme toggle tells the apps on the page about a change. The toggle also
follows a change of this key: from another tab, or from the settings page of an embedded app.

## Screenshot tests

The end-to-end tests take a full-page screenshot of the home page, of the pages `/blog/` and
`/tutorials/` and of every post, in both themes, and compare them with the images in
`e2e/screenshots`. A layout change makes
the tests (and with them the CI workflow) fail. The job of the failed tests then uploads an
artifact, for example `playwright-report-screenshots-1`. Its HTML report shows the expected
and the actual screenshot and their difference.

After an intended change, and for every new post, update the screenshots and commit them:

```sh
npm run test:e2e:update
```

Text is rendered slightly different on every operating system. The screenshots are
therefore only taken and compared on Linux, as in CI, on macOS and Windows the comparison
is skipped. To update them there, run the command in the Playwright container (use the
tag of the installed `@playwright/test` version):

```sh
docker run --rm --ipc=host -v "$PWD":/work -v /work/node_modules -w /work \
  mcr.microsoft.com/playwright:v1.65.2-noble sh -c "npm ci && npm run test:e2e:update"
```

## Structure

```text
e2e/                  End-to-end tests (Playwright)
└── screenshots/      Expected screenshots of all pages
src/
├── backstage/        Backstage apps with their own plugins, see below
├── components/       React components (TSX), the lists of posts and tags, the theme toggle
│   └── backstage/    Tiny Backstage app used by the BackstageApp component
├── content/blog/     Blog posts as .md and .mdx files
├── layouts/          Page layout
├── pages/            Home page, list of all posts, tutorials page, tag and blog post routes
├── styles/           Tailwind CSS entry point, fonts and code block themes
├── content.config.ts Schema of the blog post frontmatter
├── posts.ts          The order of the posts by date, and how many the home page shows
├── series.ts         The sections of the blog and the order of their posts
└── tags.ts           The tags of the posts, what they mean and the rules for them
```

To add a post, create a `.md` or `.mdx` file in `src/content/blog`, and add its ID to a
section in `src/series.ts`. MDX posts can import the components from `src/components` and
render them inline, for example `<Counter client:load />`.

The home page shows the three newest posts as large cards, and the ten before them in a
list. The page `/blog/` lists all posts, with the newest first. The page `/tutorials/` lists
them by section, in the order of `src/series.ts`. Every post links to its section there, and
to the posts before and after it. The build fails for a post that is in no section.

### Tags

A post has its tags in the frontmatter, for example `tags: [backstage, catalog, developers]`.
The tags and their descriptions are in `src/tags.ts`. Every post says who it is for, with
`users` or `developers`. A post about Backstage has three tags:

| Tag                      | What it says                             |
| :----------------------- | :--------------------------------------- |
| `backstage`              | The post is about Backstage              |
| A plugin, like `catalog` | The plugin that the post is mostly about |
| `users` or `developers`  | Who the post is for                      |

- The tag of the plugin is the ID of the plugin: `app`, `app-visualizer`, `catalog`, `home`,
  `permission`, `scaffolder`, `search` or `techdocs`, to name some. A post about the framework itself,
  like the one about the `PageBlueprint`, has `frontend-system` in its place. The posts about
  Backstage UI have `ui`.
- `users` is for posts that only need the config of an app. `developers` is for posts with
  code for a plugin or a module.
- The posts of the series for beginners also have `getting-started`. The ones about
  Backstage as a whole have no plugin.
- The posts about the blog itself have the tag `astro`, and an audience too.

Every post shows its tags below its title. A tag links to a page with all posts that have
it, `/tags/catalog/` for example, and the page `/blog/` lists all tags. The build fails for
a tag that is not in `src/tags.ts`, for a post without an audience, and for a post about
Backstage without a plugin.

## Inline Backstage apps

`src/components/BackstageApp.tsx` renders a tiny [Backstage](https://backstage.io) app
inline, several of them can be used in one post:

```mdx
<BackstageApp title="First app" client:visible />
```

The app itself is defined in `src/components/backstage`. Because Backstage expects to own
the whole page, the integration comes with a few constraints:

- The Backstage packages require React 18, so the whole project uses React 18.
- Backstage cannot be imported during server-side rendering. `BackstageApp` renders a
  placeholder and loads the app in the browser.
- Every app uses an in-memory history instead of the URL of the browser.
- The box around the app uses CSS containment to keep the fixed sidebar inside.
- `src/components/backstage/styles.css` undoes the `html` and `body` styles of the
  Backstage UI stylesheet and applies them to the embedded apps instead.

## Backstage apps with their own extensions

The post `backstage-apps.mdx` embeds two more Backstage apps. They don't use the `BackstageApp`
component from above: every app has its own plugins, and a compact layout instead of the
default app shell.

```text
src/backstage/
├── embedded/         EmbeddedBackstageApp, creates an app that can live inside a page
├── greeter/          App with a plugin that has two pages and a utility API
├── todos/            App with a plugin that keeps its state in a utility API
└── …                 The apps of the posts about the extension blueprints, see below
```

To add an app, create a plugin with `createFrontendPlugin`, pass it to `EmbeddedBackstageApp`
and wrap that component in an `.astro` file, see `src/backstage/greeter`. Posts import the
`.astro` file and render it in an `AppFrame`:

```mdx
import AppFrame from '../../backstage/embedded/AppFrame.astro';
import GreeterApp from '../../backstage/greeter/GreeterApp.astro';

<AppFrame>
  <GreeterApp />
</AppFrame>
```

`EmbeddedBackstageApp` takes the plugins and modules of the app as `features`, and optionally
`extensions`: the entries that a regular Backstage app has under `app.extensions` in its
`app-config.yaml`, to turn extensions on and off and to configure them. With `initialPath` an
app starts on another page than `/`.

Things to know:

- A module for the `app` plugin replaces the app history API, the layout and the navigation.
  Every app keeps its location in memory, links in an app can't be opened in a new tab.
- React components that import Backstage packages at the top level can't be imported in an
  `.mdx` file, also not with `client:only`. The `.astro` wrapper keeps them out of the server
  build.
- `EmbeddedBackstageApp` adds the Backstage UI styles to the page when the first app starts,
  with the `html` and `body` rules pointed at the apps. It doesn't need
  `src/components/backstage/styles.css`.

## Posts about the extension blueprints

The post `extension-blueprints.mdx` lists the extension blueprints of the new frontend system.
Every blueprint has a post with a running app and the code of that app:

| Post                                 | App in `src/backstage/` | The app shows                                                |
| :----------------------------------- | :---------------------- | :----------------------------------------------------------- |
| `page-blueprint`                     | `pages/`                | Route refs, a path parameter, a path from the config         |
| `sub-page-blueprint`                 | `sub-pages/`            | A page with tabs, one of them from another plugin            |
| `plugin-header-action-blueprint`     | `header-actions/`       | Actions on all pages of a plugin, one of them in a module    |
| `plugin-wrapper-blueprint`           | `plugin-wrapper/`       | State that is shared by the extensions of a plugin           |
| `api-blueprint`                      | `apis/`                 | A utility API with a dependency, replaced by a module        |
| `app-root-element-blueprint`         | `root-elements/`        | A banner outside of the layout                               |
| `nav-content-blueprint`              | `nav-content/`          | A navigation that picks pages with `take` and `rest`         |
| `app-root-wrapper-blueprint`         | `root-wrapper/`         | A context for all plugins of the app                         |
| `swappable-component-blueprint`      | `swappable-components/` | Replaced progress, error and not found components            |
| `theme-blueprint`                    | `themes/`               | Replaced light and dark themes                               |
| `icon-bundle-blueprint`              | `icons/`                | Icons that are looked up by their key                        |
| `translation-blueprint`              | `translations/`         | A second language and a replaced message                     |
| `sign-in-page-blueprint`             | `sign-in/`              | A sign-in page and the identity of the user                  |
| `analytics-implementation-blueprint` | `analytics/`            | An analytics implementation that lists the events it gets    |
| `custom-extension-blueprint`         | `dashboard/`            | An own blueprint and extension point, used by other plugins  |
| `header-item-blueprint`              | `app-header/`           | A header with a logo, a search field and a menu for the user |

The catalog and the search plugin have blueprints of their own. The apps of these posts have
the real `@backstage/plugin-catalog` and `@backstage/plugin-search`, without a backend:

| Post                                  | App in `src/backstage/`   | The app shows                                          |
| :------------------------------------ | :------------------------ | :----------------------------------------------------- |
| `entity-card-blueprint`               | `entity-cards/`           | Cards for entities with an annotation, in both columns |
| `entity-content-blueprint`            | `entity-contents/`        | Tabs on the page of an entity, two of them in a group  |
| `entity-content-layout-blueprint`     | `entity-content-layouts/` | Another arrangement of the cards of services           |
| `entity-header-layout-blueprint`      | `entity-header-layouts/`  | Another header for experimental entities               |
| `entity-header-blueprint`             | `entity-headers/`         | The same header with the deprecated blueprint          |
| `entity-context-menu-item-blueprint`  | `entity-context-menu/`    | A link and an action in the menu of an entity          |
| `entity-icon-link-blueprint`          | `entity-icon-links/`      | Links in the about card, one renamed by the config     |
| `catalog-filter-blueprint`            | `catalog-filters/`        | A checkbox that filters the list of the catalog        |
| `catalog-export-config-blueprint`     | `catalog-export/`         | A Markdown export and the columns of all exports       |
| `search-result-list-item-blueprint`   | `search-result-items/`    | A result item for the questions of a FAQ               |
| `search-filter-result-type-blueprint` | `search-result-types/`    | A result type for these questions                      |
| `search-filter-blueprint`             | `search-filters/`         | A filter for the owner of the documents                |

The home plugin has two blueprints. The apps of these posts have the real
`@backstage/plugin-home`:

| Post                         | App in `src/backstage/` | The app shows                                        |
| :--------------------------- | :---------------------- | :--------------------------------------------------- |
| `home-page-widget-blueprint` | `home-widgets/`         | Widgets with actions, shared state and settings      |
| `home-page-layout-blueprint` | `home-layouts/`         | A fixed layout in place of the grid of the home page |

The scaffolder plugin has four blueprints. The apps of these posts have the real
`@backstage/plugin-scaffolder`, and run their templates without a backend:

| Post                                    | App in `src/backstage/` | The app shows                                         |
| :-------------------------------------- | :---------------------- | :---------------------------------------------------- |
| `form-field-blueprint`                  | `form-fields/`          | A field with options and its own validation           |
| `form-decorator-blueprint`              | `form-decorators/`      | A decorator that adds the user and a secret           |
| `scaffolder-template-filter-blueprint`  | `template-filters/`     | Experimental templates, hidden until a viewer asks    |
| `scaffolder-template-outputs-blueprint` | `template-outputs/`     | A component for the output of the tasks of a template |

TechDocs has one blueprint, and an extension that is created without one. The apps of these
posts have the real `@backstage/plugin-techdocs`, with documentation from memory:

| Post                   | App in `src/backstage/` | The app shows                                              |
| :--------------------- | :---------------------- | :--------------------------------------------------------- |
| `addon-blueprint`      | `techdocs-addons/`      | An addon above the documentation, and one that changes it  |
| `techdocs-empty-state` | `techdocs-empty-state/` | An override for the tab of an entity without documentation |

The five extensions at the top of every app have no blueprint either. One post shows them
together, and each of them has its own post:

| Post                   | App in `src/backstage/` | The app shows                                                     |
| :--------------------- | :---------------------- | :---------------------------------------------------------------- |
| `app-skeleton`         | `app-skeleton/`         | The five extensions and their inputs, read from the running app   |
| `app-extension`        | `app-extension/`        | An override of `app`: a bar above the app and its sign-in page    |
| `app-root-extension`   | `app-root/`             | A sign-in page, an element and a wrapper for the four inputs      |
| `app-layout-extension` | `app-layout/`           | An override of `app/layout`: the navigation in a bar at the end   |
| `app-nav-extension`    | `app-nav/`              | An override of `app/nav`: links to other sites next to the pages  |
| `app-routes-extension` | `app-routes/`           | Redirects from the config of `app/routes`, and a path without one |

The last posts are about extensions that a plugin creates once, from a blueprint. An app
configures or overrides them:

| Post                        | App in `src/backstage/` | The app shows                                                     |
| :-------------------------- | :---------------------- | :---------------------------------------------------------------- |
| `catalog-page`              | `catalog-page/`         | Pages of two entities from the config, and an override with tiles |
| `catalog-entity-page`       | `entity-page/`          | Groups for the tabs of an entity, with aliases and their order    |
| `scaffolder-templates-page` | `template-groups/`      | Groups of templates and a filter, both from the config            |
| `techdocs-reader-page`      | `techdocs-reader/`      | The reader without header and search, the list with all docs      |

Two posts are about the tools around the extensions:

| Post                    | App in `src/backstage/` | The app shows                                                    |
| :---------------------- | :---------------------- | :--------------------------------------------------------------- |
| `app-visualizer`        | `app-visualizer/`       | The `@backstage/plugin-app-visualizer`, with the tree of the app |
| `app-extensions-config` | `extensions-config/`    | The same plugins with different entries of `app.extensions`      |

The last posts are about what connects the plugins of an app, and about extensions for some
viewers:

| Post                     | App in `src/backstage/` | The app shows                                                                           |
| :----------------------- | :---------------------- | :-------------------------------------------------------------------------------------- |
| `route-bindings`         | `route-bindings/`       | External routes of a plugin, bound by `app.routes.bindings`                             |
| `conditional-extensions` | `conditional/`          | Extensions with `if`, and a page that turns feature flags on                            |
| `permissions`            | `permissions/`          | A plugin for viewers with different permissions, and a permission API without a backend |

The newest posts are about the routes and the titles of pages, sub-pages and entity tabs:

| Post                    | App in `src/backstage/` | The app shows                                                      |
| :---------------------- | :---------------------- | :----------------------------------------------------------------- |
| `routes-and-sub-routes` | `routes/`               | A page with routes of its own, sub-pages, and links between them   |
| `entity-content-routes` | `entity-routes/`        | A tab of the entity page with routes of its own, and links into it |
| `translated-titles`     | `titles/`               | A page, sub-pages and an entity tab with titles in two languages   |

- `src/backstage/catalog/` has the entities of these apps, and a module that replaces the
  catalog API with an `InMemoryCatalogClient`. `src/backstage/search/` has a module that
  replaces the search API with one that searches a list of documents, and a small FAQ plugin.
- `src/backstage/home/` has the config that turns off the widgets of the home plugin that
  need a backend or show the current time.
- `src/backstage/scaffolder/` has a scaffolder API that knows the templates of an app and
  completes every task right away, and a wrapper that keeps the forms of the scaffolder from
  scrolling the post to the top.
- `src/backstage/techdocs/` has the TechDocs APIs for the documentation of one entity. Its
  pages are rendered the way MkDocs does it, their stylesheet is in `public/techdocs/`. A
  wrapper keeps the reader of TechDocs from scrolling the post to the top. The TechDocs
  plugin reads `process.env.HAS_REACT_DOM_CLIENT`, `astro.config.ts` defines it.
- The catalog plugin exports entities with `csv-stringify`, a library for Node.js.
  `astro.config.ts` has an alias to its build for browsers.
- Some components of Backstage use an imported SVG file as the `src` of an image, Astro turns
  such imports into objects. A Vite plugin in `astro.config.ts` resolves the SVG files of
  Backstage packages to their URL.

The posts show the source files of their apps, imported with `?raw`. A change to one of these
files changes the screenshots of its post.

`e2e/blueprints.spec.ts` tests the apps of these posts.

## Posts about the utility APIs

The post `utility-apis.mdx` lists the utility APIs of Backstage that a plugin can ask for with
`useApi`: the ones of the framework, and the ones of the plugins in the repository of
Backstage. Every API has a post with a running app and the code of that app. The app of a
post is in the directory of `src/backstage/` that has the name of the post.

| Post                                    | The app shows                                                                                                       |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| `analytics-api`                         | Events captured with `useAnalytics`, attributes from nested `AnalyticsContext`, and the list of all captured events |
| `app-history-api`                       | The snapshot of the history, push, replace, back and forward, and an API that logs every navigation                 |
| `app-language-api`                      | Three languages, a price and a date formatted with the selected one, and the API replaced by one in memory          |
| `app-theme-api`                         | Selecting a theme and clearing the selection, and chart colors by the variant of the theme                          |
| `app-tree-api`                          | The extensions of a plugin with their parent, state and output, and the extensions that render a path               |
| `config-api`                            | Required and optional values, a list of objects, and a form that calls a method with any key                        |
| `dialog-api`                            | A confirmation, a dialog that asks for a name, and a dialog with two steps, each with its result                    |
| `discovery-api`                         | Base URLs with the default, with `discovery.endpoints`, and with a module that replaces the API                     |
| `error-api`                             | Shown and hidden errors, what `error$` delivers, and a module that replaces the API                                 |
| `feature-flags-api`                     | Flags of two plugins, saved with and without merge, one registered at runtime, kept in memory                       |
| `fetch-api`                             | `plugin://` URLs and the token of the user on backend URLs only, for a signed-in user and a guest                   |
| `icons-api`                             | A lookup of a key with a fallback, a search in the keys, and the catalog showing an icon of an entity               |
| `identity-api`                          | A sign-in page with three accounts, the answers of the four methods, and a sign-out                                 |
| `route-resolution-api`                  | The paths of route refs, sub-route refs and external route refs, and the extensions of a path                       |
| `storage-api`                           | A form that writes to buckets, components that follow with `snapshot` and `observe$`, a storage in memory           |
| `toast-api`                             | Toasts with status, description, link and timeout, and a toast that the plugin closes itself                        |
| `translation-api`                       | Messages with values, plurals, formats and elements in two languages, and the API outside of a component            |
| `alert-api`                             | Alerts that are posted and observed, the same messages with the toast API, and an error that becomes an alert       |
| `app-lifecycle-api`                     | A sign-in page, an element that shows whether the app is finalized, and a log that subscribes to the lifecycle      |
| `oauth-request-api`                     | Two fake auth providers that create login requests, and a list of them in place of the dialog of the app            |
| `plugin-header-actions-api`             | A page that reads the header actions of three plugins from the API and renders them itself                          |
| `plugin-wrapper-api`                    | A page that asks for the wrapper of another plugin and renders a component of that plugin in it                     |
| `swappable-components-api`              | What `getComponent` returns with and without a replacement of the app                                               |
| `auth-provider-apis`                    | GitHub and Google auth APIs from memory: tokens with scopes, profile, identity and session state                    |
| `scm-auth-api`                          | `ScmAuth.merge` for three hosts with auth providers from memory, and a host without a provider                      |
| `scm-integrations-api`                  | The integrations from the config, the integration of a URL, and resolved paths and edit links                       |
| `catalog-api`                           | Queries against a catalog in memory: filters, fields, pages, a text search and counts                               |
| `entity-presentation-api`               | Titles of entities as they arrive from the catalog, and a module with another renderer and other icons              |
| `starred-entities-api`                  | Stars toggled with the hook and the API, shared with the catalog plugin, kept in memory                             |
| `catalog-graph-api`                     | The relations that the catalog graph knows, and a module that adds a pair for a custom relation                     |
| `catalog-import-api`                    | The three methods of the import API step by step, next to the import page of the plugin                             |
| `catalog-unprocessed-entities-api`      | Failed and pending entities from memory, on the page of the plugin and in a report with a delete button             |
| `kubernetes-api`                        | `getClusters`, the three `…ByEntity` methods and `proxy`, next to the catalog with the Kubernetes plugin            |
| `kubernetes-proxy-api`                  | Logs, events and the deletion of pods with the real client, over clusters in memory                                 |
| `kubernetes-cluster-link-formatter-api` | The links of all built-in formatters, and a module that replaces one and adds one                                   |
| `kubernetes-auth-providers-api`         | Credentials and decorated requests for six clusters, and a module that adds an OIDC provider                        |
| `scaffolder-api`                        | A page that calls the methods of the API directly, next to the scaffolder plugin                                    |
| `scaffolder-form-fields-api`            | The form fields that the API returns, next to the scaffolder, with a config that turns one field off                |
| `scaffolder-form-decorators-api`        | The form decorators that the API returns, and a template that runs with and without one                             |
| `techdocs-api`                          | The metadata of an entity with and without documentation, next to the reader                                        |
| `techdocs-storage-api`                  | A storage in memory that builds the documentation at the first sync, next to the reader                             |
| `api-docs-config-api`                   | The widget that the API docs plugin picks for every API, and a module with a widget for a custom type               |
| `config-schema-api`                     | A schema from memory, in the viewer of the config schema plugin and on a page of its own                            |
| `dev-tools-api`                         | Information about the instance, its config and its dependencies from memory                                         |
| `visits-api`                            | Visits that are saved and listed with fixed times, kept in memory                                                   |
| `notifications-api`                     | Notifications from memory: the list, the status, and marking them as read                                           |
| `signal-api`                            | A page that publishes messages to channels, and listens with `useSignal` and with `subscribe`                       |
| `permission-api`                        | A basic and a resource permission, asked with the hook, the component and `authorize`                               |
| `search-api`                            | `query` with a term, types, filters and a page cursor, and a list of every query the API got                        |

- `src/utility-apis.ts` has the facts about every API: the name of its API ref, its ID and
  type, and where its API docs, its source code and its documentation are. The tables of the
  overview (`ApiTable.astro`) and the facts at the start of every post (`ApiFacts.astro`) are
  rendered from it. A unit test checks that every API has a post.
- The eleven API refs of the auth providers share the post `auth-provider-apis`.
- The apps have no backend. Where an API needs one, a module of the app replaces the API
  with one that answers from memory, and the post shows that module too.
- `e2e/utility-apis/` has one file with tests for every post, and `helpers.ts` with the test
  that all posts share. A post without such a file fails the test of the overview.

## Posts about Backstage UI

The posts about Backstage UI show components of `@backstage/ui` without a Backstage app
around them. An example is one file in `src/backstage/ui/examples` with the component as its
default export. A post renders it with `<UiExample name="Card" />`, which shows the live
component and the source of the file below it.

`UiExampleView.tsx` gives the example what an app would give it: the stylesheet of Backstage
UI, and the attribute `data-theme-mode`, which follows the theme of the blog.

| Post                  | Examples                                                                                      |
| :-------------------- | :-------------------------------------------------------------------------------------------- |
| `backstage-ui-layout` | Text, Link, Flex, Grid, Box, Card, Avatar, Skeleton                                           |
| `backstage-ui-forms`  | Button, ButtonIcon, ToggleButton, TextField, SearchField, Select, Choices, Slider, DatePicker |
| `backstage-ui-data`   | Table, Tabs, TagGroup, List, Accordion, Alert, Dialog, Menu, Tooltip                          |

## Posts for getting started with Backstage

The series for people who are new to Backstage shows a small developer portal, with the real
plugins of Backstage and without a backend. Its parts are in `src/backstage/portal`:

- `catalog/*.yaml` are the files of the catalog, as teams have them in their repositories.
  The posts show the files, and the apps read their entities from the same files.
- `parseCatalog.ts` reads the entities of a file, `addRelations.ts` adds the relations that
  the catalog backend makes out of fields like `owner` and `dependsOn`.
- `validateEntity.ts` checks an entity with the validators of Backstage, the ones that the
  catalog backend uses. A unit test checks all files of the catalog with it.
- `portalFeatures.ts` has the plugins of the portal, the modules that replace their APIs,
  and the entries for `app.extensions`.

| Post                        | Apps                                 | What they show                                               |
| :-------------------------- | :----------------------------------- | :----------------------------------------------------------- |
| `what-is-backstage`         | PortalApp                            | A portal with a home page, a catalog, templates and search   |
| `how-backstage-works`       | HowItWorksApp                        | Plugins to turn on and off, and the requests to a backend    |
| `software-catalog`          | SoftwareCatalogApp, CatalogEditorApp | The catalog with the org and the catalog graph plugin, and   |
|                             |                                      | an editor for a `catalog-info.yaml` that the catalog reads   |
| `backstage-search`          | SearchIntroApp                       | A search over entities, documentation and an FAQ, with the   |
|                             |                                      | collators and the documents of the index above the app       |
| `home-page`                 | HomeIntroApp, HomeLayoutsApp         | A home page with widgets, visits and an edit mode, with the  |
|                             |                                      | storage of the user below it, and three default layouts      |
| `software-templates`        | TemplatesIntroApp, TemplateFormApp   | A template that makes a repository and a component, and an   |
|                             |                                      | editor for the parameters of a template with a live form     |
| `notifications-and-signals` | NotificationsIntroApp, SignalsApp    | The notifications page with backend plugins that send to     |
|                             |                                      | users, owners and everyone, and a plugin that hears signals  |
| `template-notifications`    | TemplateNotificationsApp             | A template with steps that send notifications, the page of   |
|                             |                                      | the notifications, and who got each of them above the app    |
| `techdocs`                  | TechDocsIntroApp, TechDocsEditorApp  | The reader of TechDocs with documentation that is built from |
|                             |                                      | Markdown files, and an editor for these files with a build   |
| `sign-in-and-identity`      | IdentityIntroApp                     | A sign-in page with accounts of a provider, four configs of  |
|                             |                                      | sign-in resolvers, and the identity of the session below     |
| `permissions-for-users`     | PermissionsIntroApp                  | A catalog and templates behind a sign-in, four policies, and |
|                             |                                      | the decisions of the policy for the user below the app       |
| `app-config`                | ConfigIntroApp                       | An editor for two config files and the environment, a portal |
|                             |                                      | that starts with them, and the config that the browser gets  |
| `feature-flags`             | FlagsIntroApp                        | The settings page of Backstage with two flags of a plugin,   |
|                             |                                      | and a panel with what the browser stored for them            |
| `api-docs`                  | ApiDocsIntroApp                      | The API docs plugin with an OpenAPI and a gRPC API, their    |
|                             |                                      | providers and consumers, read from YAML files                |
| `kubernetes`                | KubernetesIntroApp                   | The Kubernetes plugin with two mock clusters: pods, logs,    |
|                             |                                      | a release that crashes and a cluster that does not answer    |
| `user-settings`             | SettingsIntroApp                     | The settings page for a signed-in user: theme, a second      |
|                             |                                      | language, a GitHub account, and what the browser stored      |
| `teams-and-people`          | OrgIntroApp                          | The org plugin for a department with two teams: profiles,    |
|                             |                                      | members, and ownership with and without the groups below     |
| `registering-a-service`     | ImportIntroApp                       | The page of the catalog import plugin with a mock code host: |
|                             |                                      | register a file, refresh, a mistake, and a pull request      |
| `catalog-graph`             | GraphIntroApp                        | The page of the catalog graph plugin for two systems, with   |
|                             |                                      | five questions that are configs of the page                  |

The app of `how-backstage-works` wraps the clients of its plugins with `RequestLog`
(`src/backstage/how-it-works/requestLog.ts`). The clients answer from memory, and the log
has the request that the real client sends for the same call. The list below the app waits
until the requests have stopped for a moment: pages of the catalog call their client while
React renders them, and an update at that time would start the page again.

The apps of `home-page` have a storage in memory (`src/backstage/embedded/MemoryStorage.ts`)
in place of the `localStorage` of the browser, so every app starts with the layout of its
config. They also have a layout module (`home-intro/wideGridLayoutModule.tsx`) that renders
the grid of the home plugin with twelve columns at the width of a post: the default grid has
six columns there, and puts all widgets below each other.

The template of `software-templates` does its work in the browser. `InMemoryScaffolderApi`
takes actions that run there, and `src/backstage/templates-intro/world.ts` has four with the
names and inputs of real ones: `fetch:template` fills in the files of a skeleton,
`publish:github` adds a repository to a list below the app, and `catalog:register` reads the
`catalog-info.yaml` of that repository into the catalog of the app
(`src/backstage/catalog/MutableCatalog.ts`). Steps with an action that the API does not have
still only log their input, as in the other posts.

The apps of `notifications-and-signals` have no WebSocket and no database.
`src/backstage/notifications-intro/NotificationsBackend.ts` plays the notifications backend:
it finds the users of a recipient in the catalog of the app, as the real backend does, keeps
the notifications of the guest, and is the notifications API of the app. `BrowserSignals.ts`
is the signal API: a channel is a list of listeners in the page. The first two notifications
get their dates when the page loads, so their age in the list is always the same.

The documentation of `techdocs` is built in the browser. The post shows the files of a
repository (`src/backstage/techdocs-intro/shop-api`), and `buildDocs.ts` does in small what
MkDocs does with them: it reads the name and the navigation from `mkdocs.yml`, renders every
Markdown file with micromark, links the pages, and cuts them into sections for the search.
`techDocsWith` in `src/backstage/techdocs/inMemoryTechDocs.ts` gives such pages to the
TechDocs plugin in place of a backend.

The sign-in of `sign-in-and-identity` has no auth backend. `src/backstage/identity/signIn.ts`
does its part: it has the two common sign-in resolvers of Backstage with their logic and
their messages, and finds the user of an account in the catalog of the app. The sign-in page
(`exampleIdSignInModule.tsx`) lists the accounts of a provider that does not exist.

The app of `permissions-for-users` has no permission backend.
`src/backstage/permissions-intro/PermissionBackend.ts` is the permission API of the app and
its catalog API. It asks a policy of `policies.ts`, which are classes as a real backend has
them. For a conditional decision it does the part of the catalog backend: it checks the
conditions for one entity (`catalogConditions.ts`), and leaves the entities out of every
answer of the catalog that the user may not read.

The portal of `app-config` starts with the config of an editor. `loadConfig.ts` in
`src/backstage/config-intro` has the rules of the config loader of Backstage: the order of
the files, the merge, and the variables of the environment. `visibility.ts` has the
visibilities of the real config schemas for the keys of the example, and `catalogFromConfig.ts`
reads the files of `catalog.locations` with the rules for kinds. `EmbeddedBackstageApp` takes
more config with `config`, and a `name` for an app whose title changes.

The portal of `feature-flags` has the real user settings plugin (`@backstage/plugin-user-settings`).
Its flags are in the local storage of the browser under the key `featureFlags`, as in every
Backstage app, so they are shared with the app of `conditional-extensions`. "Open the portal in
another browser" removes only the flags of this post.

The portal of `api-docs` has the real API docs plugin (`@backstage/plugin-api-docs`). Its catalog
is `src/backstage/api-docs-intro/apiCatalog.ts`: three YAML files of the post, and the website,
the system and the teams of the portal.

The portal of `kubernetes` has the real Kubernetes plugin (`@backstage/plugin-kubernetes`). A
module replaces its API with `src/backstage/kubernetes-intro/fakeKubernetesApi.ts`, which answers
with the objects of `clusterData.ts`: deployments, replica sets, pods, services and an
autoscaler, as the Kubernetes backend sends them. The logs of a pod are text of that file too.

The portal of `user-settings` has the real user settings plugin, with a person who is signed
in (`settingsSignIn.tsx`), German texts for the plugin (`germanSettings.ts`) and a GitHub auth
API that connects an account without GitHub (`fakeGithubAuth.ts`). Its sign-out never ends: a
Backstage app loads its start page after a sign-out, and that would be the start page of the
blog. The app is started again with its sign-in page.

A theme that is chosen on the settings page of an app is the theme of the blog too.
`src/backstage/embedded/blogThemeSyncModule.tsx` sends a `storage` event for the key `theme`
after such a change, and the theme toggle of the blog follows these events. The apps of
`user-settings` and `feature-flags` have this module.

The organization of `teams-and-people` is in `src/backstage/org-intro/catalog`: `groups.yaml`
with a department and two teams, and `users.yaml` with five people. `orgCatalog.ts` adds the
software of the shop, and has functions that count members and owned entities directly or with
the groups below, as the cards of the org plugin do. The browser tests expect the same numbers on
the cards. The buttons above the portal are configs of the cards `entity-card:org/members-list` and
`entity-card:org/ownership`.

The app of `registering-a-service` has the page of `@backstage/plugin-catalog-import`, and two
objects in `src/backstage/import-intro` that stand in for the backends. `codeHost.ts` is a code
host with repositories, files and pull requests. `importCatalog.ts` is a catalog that registers
locations: it reads the file of an address from the code host, checks the entities with the
validators of Backstage, and can read all locations again or unregister one. `fakeImportApi.ts`
is the API of the import page on top of both. A real one asks the code host and the catalog
backend. The panel below the portal shows the state of both objects, and the browser tests read
it.

The app of `catalog-graph` has the page of `@backstage/plugin-catalog-graph`. Its catalog is the
shop of the other posts and a second system, `src/backstage/graph-intro/catalog/payments.yaml`.
The buttons above the portal are configs of `page:catalog-graph`: the start of the graph, its
depth and its relations. `reachable` in `graphCatalog.ts` follows the relations in the same way as
the page, and the tests take the expected boxes of a picture from it. The graph zooms with the
mouse wheel, so the app passes the wheel on to the graph only together with the Ctrl key. Without
it, the wheel scrolls the post.

The catalog client of all apps is `src/backstage/catalog/BrowserCatalogClient.ts`. It is the
`InMemoryCatalogClient` that Backstage has for tests, with one change: that client ignores
the keys of a filter that follow a key with a list of values. The card of the org plugin with
what a team owns needs such a filter.

## Guides for plugin developers

These posts are about a task of a plugin developer, not about one blueprint. Their tests are
in `e2e/guides.spec.ts`.

| Post                  | Apps                | What they show                                               |
| :-------------------- | :------------------ | :----------------------------------------------------------- |
| `developing-plugins`  | PluginPartsApp      | The start page for developers: a plugin with five extensions |
|                       |                     | and a panel that turns them off with `app.extensions`        |
| `user-identity`       | IdentityDevApp      | A plugin that asks the identity API for the user, lists the  |
|                       |                     | owned components, and calls its backend with the fetch API   |
| `changing-a-plugin`   | OverridesApp        | A plugin and six ways to change it from outside: config, a   |
|                       |                     | translation, a component, an API and two kinds of overrides  |
| `your-first-plugin`   | FirstPluginApp      | A plugin in three steps: a page, an API that asks a backend, |
|                       |                     | and a card on the pages of components in the catalog         |
| `testing-a-plugin`    | TestCasesApp        | The cases of the unit test of a card, rendered in an app     |
|                       |                     | with the fake API of each case and a check for its text      |
| `migrating-a-plugin`  | MigrationApp        | A plugin of the old frontend system at three steps of its    |
|                       |                     | migration: converted, with blueprints, and migrated          |
| `plugin-config`       | PluginConfigApp     | A plugin that reads its keys with the config API, for six    |
|                       |                     | `app-config.yaml` files, with and without a config schema    |
| `plugin-errors`       | PluginErrorsApp     | A plugin whose backend can go down: an error in the page,    |
|                       |                     | toasts, the error API, and the error boundary of a tab       |
| `extensible-plugin`   | ExtensiblePluginApp | A plugin with two inputs, and three plugins that attach      |
|                       |                     | columns and a summary to them: one input takes one extension |
| `publishing-a-plugin` | PublishedPluginApp  | An app that finds its plugins among its dependencies with    |
|                       |                     | `app.packages`, and a page with the info of every plugin     |

The app of `user-identity` has the sign-in page of `sign-in-and-identity`, with a token for
the session. `src/backstage/identity/backendFetchModule.ts` replaces the fetch API of the app
with `createFetchApi` of `@backstage/core-app-api` and the two middlewares of the default
one. Its last function is `createFakeBackend` of `fakeBackend.ts` in place of the network: a
backend with one route that reads the user from the token. The token has the shape of a
Backstage token, and no signature.

The plugin of `changing-a-plugin` is `src/backstage/overrides/statusPlugin.tsx`. Every way to
change it is a file of its own there (`withConfig.ts`, `withTranslation.ts`, …), and the post
shows these files. The app installs the ones whose checkbox is on.

The steps of `your-first-plugin` are `step1.tsx` to `step3.tsx` in `src/backstage/first-plugin`,
each one a whole plugin with the ID `on-call`. `onCallBackend.ts` plays the backend of the
plugin: the app gives it to `backendFetchModule`, so the real client of the plugin and the
real fetch API make the requests.

The tests of `testing-a-plugin` are `src/backstage/testing/*.test.ts(x)`. They test the plugin
of `your-first-plugin` with `@backstage/frontend-test-utils`, and `npm test` runs them with all
other unit tests. For them, `vitest.config.ts` lets Vite bundle the packages of Backstage and
Material UI, and `src/testSetup.ts` removes what a test rendered. `cases.ts` has the cases of
the test of the card, and the app of the post shows the same cases.

`src/backstage/migration/legacy.tsx` of `migrating-a-plugin` is a plugin for the old frontend
system on purpose. It uses `@backstage/core-plugin-api` and `@backstage/core-components`, and the
type check has hints about deprecated APIs for this file. `step1Converted.tsx` converts it with
`@backstage/core-compat-api`, `step2Blueprints.tsx` puts blueprints around its components, and
the last step is the plugin of `your-first-plugin`.

The plugin of `plugin-config` is in `src/backstage/plugin-config`: `config.d.ts` is its schema,
`statusConfig.ts` reads the keys, and `statusPlugin.tsx` calls that in the factory of its API.
`statusSchema.ts` is the same schema as a JSON schema, written by hand. A unit test makes one out
of the `config.d.ts` with the TypeScript compiler and compares the two. `configSchema.ts` does the
part of a backend: `checkConfig` compares a file with the schema, and `frontendPart` takes the
keys with the visibility `frontend`. The app of the post gets only that part as its config. For
the messages of the config API, the config of all embedded apps has the name `app-config.yaml`.

The plugin of `plugin-errors` is `src/backstage/plugin-errors/deployPlugin.tsx`. Its backend is
`FakeDeployBackend` in `deployApi.ts`, an object with a switch that makes every request fail.
`errorCollectorModule.tsx` is a module of the app that listens to the error API, and the panel
below the app lists what it got. `deployPage.test.tsx` tests the page with `mockApis.toast()` and
`mockApis.error()`. One button of the page has no handler for a failed promise on purpose: the
browser tests of this post cause an unhandled rejection, and expect the toast of the app for it.

The plugin of `extensible-plugin` is `src/backstage/extensible-plugin/servicesPlugin.tsx`, and
`servicesReact.tsx` has its two blueprints, as the library package of a real plugin has them.
`otherPlugins.tsx` has the three plugins that use the blueprints. With the costs plugin and the
quality plugin, the app has two extensions for an input that takes one: it shows the error page
of `createApp`, and the browser tests expect that page. `inputReporterModule.tsx` reads the tree
of extensions with `coreApis.appTree` for the panel below the app. `extensionPoints.test.tsx`
starts apps with `renderTestApp`, and has a test for every claim of the post about inputs.

The packages of `publishing-a-plugin` are in `src/backstage/publishing`: four modules with a
plugin, and a folder `packages` with their `package.json` files and one `catalog-info.yaml`.
`appDependencies.ts` writes the list of packages that the Backstage CLI writes when it builds a
real app, into `window['__@backstage/discovered__']`. `createApp` reads it only for an app with
`app.packages` in its config, so no other app of the blog gets these plugins. For that key,
`EmbeddedBackstageApp` has the prop `appConfig`. `publishing.test.tsx` reads the `package.json`
of every frontend plugin of Backstage in `node_modules`, and checks the fields that the post
names for a published package.

The plugin of `developing-plugins` is `src/backstage/plugin-parts/releasesPlugin.tsx`, with one
extension of five blueprints. Every part that it draws shows the ID of its extension. `parts.ts`
lists these extensions for the panel above the app, and makes the entries of `app.extensions`
for the ones that are turned off. The post is also the index of the guides: a new guide gets a
line in its section "The path through the guides".

## CI and publishing

- `.github/workflows/ci.yml` checks the formatting, type-checks, tests (unit and end-to-end) and builds every pull request and the `main` branch. Its jobs run at the same time:
  - `checks`: formatting, types and unit tests, without a browser.
  - `e2e (apps-1)` to `e2e (apps-3)`: the end-to-end tests of the apps, in three parts.
  - `e2e (screenshots-1)` and `e2e (screenshots-2)`: the screenshot tests, in two parts. They have the tag `@screenshot`.
  - `build-and-test`: passes if all jobs above passed. It is the one check to look at, or to require for a merge.

  Every `e2e` job builds the site and runs its part with a worker for every core. More tests need no change of the workflow: Playwright splits them over the parts (`--shard`).

- `.github/workflows/publish.yml` publishes the `main` branch to GitHub Pages. This
  requires **Settings → Pages → Source** to be set to **GitHub Actions**.
