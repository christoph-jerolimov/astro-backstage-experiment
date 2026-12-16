import type { ScmIntegrationRegistry } from '@backstage/integration';

export interface UrlDescription {
  /** The type and the title of the integration of the URL, like `github (github.com)`. */
  integration?: string;
  /** Where the web interface of the host edits the file. */
  editUrl: string;
  /** The URL of the path, seen from the file. */
  resolvedUrl?: string;
  /** The message of the error that `resolveUrl` threw. */
  error?: string;
}

export interface UrlQuestion {
  /** The URL of a file in a repository. */
  url: string;
  /** A path, relative to the file or to the root of its repository. */
  path: string;
  /** A line of the file at the path, counted from 1. */
  lineNumber?: number;
}

/** Asks the registry of the integrations what it knows about the URL of a file. */
export function describeUrl(
  registry: ScmIntegrationRegistry,
  { url, path, lineNumber }: UrlQuestion,
): UrlDescription {
  // `byUrl` compares the host of the URL with the hosts of the integrations.
  const integration = registry.byUrl(url);
  const description: UrlDescription = {
    integration: integration && `${integration.type} (${integration.title})`,
    // Without an integration for the URL, the registry returns the URL as it is.
    editUrl: registry.resolveEditUrl(url),
  };
  try {
    // The integration knows where the path of a file starts in the URLs of its host.
    description.resolvedUrl = registry.resolveUrl({ url: path, base: url, lineNumber });
  } catch (error) {
    description.error = String(error);
  }
  return description;
}
