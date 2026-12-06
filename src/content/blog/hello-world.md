---
title: Hello, world!
description: The first post of this blog, written in plain Markdown.
pubDate: 2026-12-01
tags: [astro, developers]
---

Welcome to this blog! This post is a plain **Markdown** file located at
`src/content/blog/hello-world.md`.

## What is in the box?

- [Astro](https://astro.build) renders every page to static HTML
- [Tailwind CSS](https://tailwindcss.com) styles the pages
- Markdown and MDX files are the source of all blog posts
- Code blocks are highlighted at build time
- Everything is written in TypeScript

## Writing a post

Create a new `.md` or `.mdx` file in `src/content/blog` and start with some frontmatter:

```md
---
title: My new post
description: A short summary that is shown on the home page.
pubDate: 2026-12-24
tags: [astro, developers]
---

The content of the post…
```

The tags say what a post is about and who it is for: every post has `users` or
`developers`.

> The frontmatter is validated with a schema, so a typo in a field name or a post without
> an audience fails the build instead of silently producing a broken page.

That's it. Happy writing!
