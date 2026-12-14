import type { JsonObject } from '@backstage/types';

/**
 * What the `app-config.yaml` of the app has for integrations: the GitHub and the GitLab of a
 * company. The public hosts like `github.com` need no entry.
 */
export const integrationsConfig: JsonObject = {
  integrations: {
    github: [{ host: 'ghe.example.com', apiBaseUrl: 'https://ghe.example.com/api/v3' }],
    gitlab: [{ host: 'gitlab.example.com', apiBaseUrl: 'https://gitlab.example.com/api/v4' }],
  },
};
