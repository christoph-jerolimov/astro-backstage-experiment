# astro-backstage-experiment

A simple blog built with [Astro](https://astro.build), Tailwind CSS, MDX and React. Everything is TypeScript.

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

The end-to-end tests need a browser, install it once with `npx playwright install chromium`.

## Structure

```text
e2e/                  End-to-end tests (Playwright)
src/
├── backstage/        Backstage apps with their own plugins, see below
├── components/       React components (TSX) and their unit tests
│   └── backstage/    Tiny Backstage app used by the BackstageApp component
├── content/blog/     Blog posts as .md and .mdx files
├── layouts/          Page layout
├── pages/            Home page and blog post route
├── styles/           Tailwind CSS entry point
└── content.config.ts Schema of the blog post frontmatter
```

To add a post, create a `.md` or `.mdx` file in `src/content/blog`. MDX posts can import
the components from `src/components` and render them inline, for example
`<Counter client:load />`.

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
└── todos/            App with a plugin that keeps its state in a utility API
```

To add an app, create a plugin with `createFrontendPlugin`, pass it to `EmbeddedBackstageApp`
and wrap that component in an `.astro` file, see `src/backstage/greeter`. Posts import the
`.astro` file.

Things to know:

- A module for the `app` plugin replaces the app history API, the layout and the navigation.
  Every app keeps its location in memory, links in an app can't be opened in a new tab.
- React components that import Backstage packages at the top level can't be imported in an
  `.mdx` file, also not with `client:only`. The `.astro` wrapper keeps them out of the server
  build.
- `EmbeddedBackstageApp` adds the Backstage UI styles to the page when the first app starts,
  with the `html` and `body` rules pointed at the apps. It doesn't need
  `src/components/backstage/styles.css`.

## CI and publishing

- `.github/workflows/ci.yml` checks the formatting, type-checks, tests (unit and end-to-end) and builds every branch and pull request.
- `.github/workflows/publish.yml` publishes the `main` branch to GitHub Pages. This
  requires **Settings → Pages → Source** to be set to **GitHub Actions**.
