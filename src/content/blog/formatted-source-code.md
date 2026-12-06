---
title: Formatted source code
description: Code blocks in different languages, highlighted at build time without any client-side JavaScript.
pubDate: 2026-12-02
tags: [astro, developers]
---

Every fenced code block is highlighted by [Shiki](https://shiki.style) when the page is
built. The browser receives plain HTML and CSS, no JavaScript is needed.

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

Inline code like `const answer = 42` works as well.
