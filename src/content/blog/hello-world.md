---
title: 'Hello, world! How this blog is made'
description:
  The first post of this blog, in plain Markdown. What the blog is built with, and how to add
  a post of your own.
pubDate: 2026-12-01
tags: [astro, developers]
---

Welcome to this blog! It is about [Backstage](https://backstage.io) and its new frontend system,
and many posts run a real Backstage app between their paragraphs. This first post shows what the
blog is made of and how to add a post in a few minutes.

The post itself is a plain **Markdown** file: `src/content/blog/hello-world.md`.

## What is in the box?

- [Astro](https://astro.build) renders every page to static HTML
- [Tailwind CSS](https://tailwindcss.com) styles the pages
- Markdown and MDX files are the source of all blog posts
- Code blocks are highlighted at build time with Shiki, see
  [Formatted source code](../formatted-source-code/)
- [React](https://react.dev) components run inside MDX posts, from a
  [counter](../interactive-counter/) to [whole Backstage apps](../inline-backstage-apps/)
- Everything is written in TypeScript

## Writing a post

1. Create a new file in `src/content/blog`. Use `.md` for plain text, and `.mdx` if the post
   imports components. The file name is the ID of the post and its path: `my-new-post.md`
   becomes `/blog/my-new-post/`.
2. Start the file with some frontmatter:

   ```md
   ---
   title: My new post
   description: A short summary that is shown on the home page.
   pubDate: 2026-12-24
   tags: [astro, developers]
   ---

   The content of the post…
   ```

3. Add the ID of the post to a section in `src/series.ts`. The tutorials page lists the posts
   in this order, and the build fails for a post that is missing there.

## Tags

The tags say what a post is about and who it is for. Every post has exactly one audience:

- `users` for people who have not used Backstage yet
- `developers` for people who already build with Backstage, or with this blog

A post about Backstage also has the `backstage` tag and the plugin that it is mostly about, for
example `catalog`. All tags and their rules are in `src/tags.ts`, and the tags of a post must be
in the order of that file.

> The frontmatter is validated with a schema, so a typo in a field name, an unknown tag or a
> post without an audience fails the build instead of silently producing a broken page.

## Related posts

- [Formatted source code](../formatted-source-code/): code blocks in many languages
- [An interactive counter](../interactive-counter/): the first MDX post with a React component
- [Two Backstage apps in one blog post](../inline-backstage-apps/): a Backstage app inside a post
- [What is Backstage?](../what-is-backstage/): the start of the posts for new readers
- [The extension blueprints](../extension-blueprints/): the start of the series about the new
  frontend system

That's it. Happy writing!
