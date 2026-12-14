import unprocessedEntitiesPlugin from '@backstage/plugin-catalog-unprocessed-entities/alpha';
import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { unprocessedApiModule } from './unprocessedApiModule';
import { reportPlugin } from './unprocessedPlugin';

const features = [reportPlugin, unprocessedEntitiesPlugin, unprocessedApiModule];

/** The page of the plugin is off by default. In an `app-config.yaml` this turns it on. */
const extensions: JsonValue[] = ['page:catalog-unprocessed-entities'];

/**
 * An app with the unprocessed entities plugin and a page that reads the same API. A module
 * replaces the API with records from memory.
 */
export default function CatalogUnprocessedEntitiesApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Unprocessed entities app"
      features={features}
      extensions={extensions}
    />
  );
}
