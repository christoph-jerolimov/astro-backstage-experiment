import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { checkTags, tagNames } from './tags';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    // Only the tags of `src/tags.ts`, which also has the rules for them.
    tags: z
      .array(z.enum(tagNames))
      .default([])
      .superRefine((postTags, context) => {
        const problem = checkTags(postTags);
        if (problem) {
          context.addIssue({ code: 'custom', message: problem });
        }
      }),
  }),
});

export const collections = { blog };
