import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/testSetup.ts'],
    server: {
      deps: {
        // The packages of Backstage and of Material UI have imports that Node does not
        // resolve as ES modules. Vite does, when it bundles them for the tests.
        inline: [/@backstage\//, /material-ui-popup-state/, /@mui\//, /@material-ui\//],
      },
    },
  },
});
