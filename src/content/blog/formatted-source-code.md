---
title: Formatted source code
description: Code blocks in TypeScript, TSX, shell, JSON and diffs, highlighted at build time by Shiki in a light and a dark theme, without client-side JavaScript.
pubDate: 2026-12-02
tags: [astro, developers]
---

Every fenced code block in a post is highlighted by [Shiki](https://shiki.style) when Astro
builds the page. The browser gets plain HTML and CSS, so highlighting costs no JavaScript and
works before anything is hydrated. This post shows the languages that the other posts use.

## How it is set up

- `astro.config.ts` passes two themes to Shiki in `markdown.shikiConfig.themes`:
  `github-light` and `github-dark`, both defined in `src/code-themes.ts`.
- Shiki writes the colors of both themes into the HTML. A CSS rule in `src/styles/global.css`
  switches to the dark colors when the page has the `dark` class. The theme toggle needs no
  second build and no script for the code.
- A block only needs a language after the three backticks, for example ` ```ts `.

MDX posts that show the source of a file use the `<Code>` component of `astro:components`
with the same `codeThemes`. See [An interactive counter](../interactive-counter/) for an
example.

## TypeScript

```ts
interface Post {
  title: string;
  pubDate: Date;
}

export function newestFirst(posts: Post[]): Post[] {
  return posts.toSorted((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}
```

## TSX

```tsx
export function Greeting({ name }: { name: string }) {
  return <p className="font-bold">Hello, {name}!</p>;
}
```

## Shell

```bash
npm install
npm run dev
```

## JSON

```json
{
  "name": "my-blog",
  "private": true
}
```

## Diff

A `diff` block colors removed lines red and added lines green:

```diff
- const greeting = 'Hello';
+ const greeting = 'Hello, world!';
```

## Inline code

Inline code like `const answer = 42` is set in the same monospace font, but it is not
highlighted.

## Related posts

- [Hello, world!](../hello-world/): what the blog is built with, and how to write a post.
- [An interactive counter](../interactive-counter/): an MDX post that shows the source of its
  component with `<Code>`.
- [Two tiny Backstage apps](../backstage-apps/): code blocks next to live Backstage apps.
