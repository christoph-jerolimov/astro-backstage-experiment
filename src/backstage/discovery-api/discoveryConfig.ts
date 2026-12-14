import type { JsonObject } from '@backstage/types';

/** The part of the `app-config.yaml` that sends some plugins to another address. */
export const discoveryConfig: JsonObject = {
  discovery: {
    endpoints: [
      { target: 'https://catalog.example.com/api/catalog', plugins: ['catalog'] },
      {
        // The backend reads the same config: it uses `internal`, the browser `external`.
        target: {
          internal: 'http://search.internal:7007/api/search',
          external: 'https://search.example.com/api/search',
        },
        plugins: ['search'],
      },
      { target: 'https://eu.example.com/api/{{pluginId}}', plugins: ['techdocs', 'weather'] },
    ],
  },
};
