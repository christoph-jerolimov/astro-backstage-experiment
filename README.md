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

## CI and publishing

- `.github/workflows/ci.yml` checks the formatting, type-checks, tests (unit and end-to-end) and builds every branch and pull request.
- `.github/workflows/publish.yml` publishes the `main` branch to GitHub Pages. This
  requires **Settings → Pages → Source** to be set to **GitHub Actions**.
