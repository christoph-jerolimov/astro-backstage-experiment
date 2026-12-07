---
title: Hello, world!
description: The first post on this blog, written in plain Markdown. What the blog is built with, and how to add a post of your own.
pubDate: 2026-12-01
tags: [astro, developers]
---

Welcome to this blog! This post is a plain **Markdown** file at
`src/content/blog/hello-world.md`.

## What's in the box

- [Astro](https://astro.build) renders every page to static HTML
- [Tailwind CSS](https://tailwindcss.com) styles the pages
- Every post is a Markdown or MDX file
- Code blocks are highlighted at build time
- Everything is written in TypeScript

## Write a post

Create a new `.md` or `.mdx` file in `src/content/blog` and start it with frontmatter:

```md
---
title: My new post
description: A short summary that is shown on the home page.
pubDate: 2026-12-24
tags: [astro, developers]
---

The content of the post…
```

Tags say what a post is about and who it is for: every post has either `users` or
`developers`. The allowed tags are listed in `src/tags.ts`. Then add the post's ID (its file
name without the extension) to a section in `src/series.ts`, which sets the reading order.

> The frontmatter is validated against a schema, so a misspelled field or a post without an
> audience fails the build instead of silently producing a broken page. So does a post that
> is missing from `src/series.ts`.

That's it. Happy writing!
