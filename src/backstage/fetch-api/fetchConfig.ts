import type { JsonObject } from '@backstage/types';

/**
 * What the `app-config.yaml` of the app has for the discovery API. The backend of the
 * reports plugin runs on a host of its own, all other plugins are at `backend.baseUrl`.
 */
export const fetchConfig: JsonObject = {
  discovery: {
    endpoints: [{ target: 'https://reports.example.com/api/reports', plugins: ['reports'] }],
  },
};
