---
title: Formatted source code
description: Code blocks in several languages, highlighted at build time with Shiki in a light and a dark theme, without any client-side JavaScript.
pubDate: 2026-12-02
tags: [astro, developers]
---

[Shiki](https://shiki.style) highlights every fenced code block when the page is built, in
a light and a dark theme that follow the blog's theme. The browser receives plain HTML and
CSS; no JavaScript is needed.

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

```diff
- const greeting = 'Hello';
+ const greeting = 'Hello, world!';
```

Inline code like `const answer = 42` works too.
