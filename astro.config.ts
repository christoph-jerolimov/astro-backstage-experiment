import { defineConfig } from 'astro/config';
import type { Plugin } from 'vite';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { codeThemes } from './src/code-themes';

/**
 * Some components of Backstage import an SVG file and use the import as the `src` of an image.
 * Astro turns the import of an image into an object with its metadata. For the files of
 * Backstage, this plugin turns it back into the URL that these components expect.
 */
const backstageSvgUrls: Plugin = {
  name: 'backstage-svg-urls',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (!source.endsWith('.svg')) {
      return undefined;
    }
    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
    return resolved?.id.includes('/node_modules/@backstage/') ? `${resolved.id}?url` : undefined;
  },
};

// https://astro.build/config
export default defineConfig({
  integrations: [mdx(), react()],
  markdown: {
    // Code blocks are highlighted at build time with Shiki, in a light and a dark theme.
    shikiConfig: { themes: codeThemes },
  },
  vite: {
    plugins: [tailwindcss(), backstageSvgUrls],
    define: {
      // The TechDocs plugin renders into its documentation with the `react-dom/client` of
      // React 18, or with the `react-dom` of React 17. The build of a Backstage app sets this.
      'process.env.HAS_REACT_DOM_CLIENT': 'true',
    },
    resolve: {
      alias: {
        // The catalog plugin exports entities as CSV with a library that is written for
        // Node.js and needs `Buffer` and `stream`. The library has a build for browsers.
        'csv-stringify/lib/sync': 'csv-stringify/lib/browser/sync.js',
      },
    },
  },
});
