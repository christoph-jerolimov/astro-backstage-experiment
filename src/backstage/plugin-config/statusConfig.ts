import type { Config } from '@backstage/config';

export interface StatusSettings {
  /** The address of the status page. */
  url: string;
  refreshSeconds: number;
  services: { name: string; title: string }[];
}

export const DEFAULT_REFRESH_SECONDS = 60;

/**
 * Reads the config of the plugin. The answer is `undefined` for an app without the key
 * `status`: the plugin is installed and not set up.
 */
export function readStatusSettings(config: Config): StatusSettings | undefined {
  // An optional key: `undefined` when it is not there, no error.
  const status = config.getOptionalConfig('status');
  if (!status) {
    return undefined;
  }

  return {
    // A required key: `getString` throws when it is missing, with the key in the message.
    url: status.getString('provider.url'),
    // An optional key with a default. The default is here in the code, and in the schema
    // as a text for people.
    refreshSeconds: status.getOptionalNumber('refreshSeconds') ?? DEFAULT_REFRESH_SECONDS,
    // A list of objects: every element is a config of its own.
    services: (status.getOptionalConfigArray('services') ?? []).map((service) => ({
      name: service.getString('name'),
      title: service.getOptionalString('title') ?? service.getString('name'),
    })),
  };
}
