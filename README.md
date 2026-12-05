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
├── backstage/        Backstage apps that can be embedded in a post
├── components/       React components (TSX) and their unit tests
├── content/blog/     Blog posts as .md and .mdx files
├── layouts/          Page layout
├── pages/            Home page and blog post route
├── styles/           Tailwind CSS entry point
└── content.config.ts Schema of the blog post frontmatter
```

To add a post, create a `.md` or `.mdx` file in `src/content/blog`. MDX posts can import
the components from `src/components` and render them inline, for example
`<Counter client:load />`.

## Backstage apps

The post `backstage-apps.mdx` embeds two [Backstage](https://backstage.io) apps that are built
with the new frontend system. They run only in the browser.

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

- Backstage needs React 18, it doesn't work with React 19.
- Every app keeps its location in memory, the URL of the page doesn't change. Links in an app
  can't be opened in a new tab.
- React components that import Backstage packages can't be imported in an `.mdx` file, also
  not with `client:only`. The `.astro` wrapper keeps them out of the server build.
- Don't import `@backstage/ui/css/styles.css` in a component. Astro would add it to every page
  and it restyles `body`. `EmbeddedBackstageApp` adds the styles when the first app starts.

## CI and publishing

- `.github/workflows/ci.yml` checks the formatting, type-checks, tests (unit and end-to-end) and builds every branch and pull request.
- `.github/workflows/publish.yml` publishes the `main` branch to GitHub Pages. This
  requires **Settings → Pages → Source** to be set to **GitHub Actions**.
