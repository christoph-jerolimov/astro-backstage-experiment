import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { codeThemes } from './src/code-themes';

// https://astro.build/config
export default defineConfig({
  integrations: [mdx(), react()],
  markdown: {
    // Code blocks are highlighted at build time with Shiki, in a light and a dark theme.
    shikiConfig: { themes: codeThemes },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
