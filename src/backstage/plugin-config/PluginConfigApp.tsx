import type { JsonObject, JsonValue } from '@backstage/types';
import { useId, useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { toYaml } from '../embedded/toYaml';
import { checkConfig, frontendPart } from './configSchema';
import { statusPlugin } from './statusPlugin';
import { statusSchema } from './statusSchema';

const features = [statusPlugin];

const provider = { url: 'https://status.example.com', apiToken: '${STATUS_API_TOKEN}' };
const services = [
  { name: 'shop-api', title: 'Shop API' },
  { name: 'payments', title: 'Payments' },
  { name: 'invoice-worker' },
];

export interface ConfigFile {
  label: string;
  description: string;
  /** The `app-config.yaml` of the app, as far as this post needs it. */
  file: JsonObject;
}

export const files: ConfigFile[] = [
  {
    label: 'All keys',
    description:
      'Every key of the plugin has a value. The third service has no title, so the page shows its name.',
    file: { status: { provider, refreshSeconds: 30, services } },
  },
  {
    label: 'Only the required key',
    description:
      'The address is the only key that the plugin needs. The code has a default for the rest: 60 seconds, and no services.',
    file: { status: { provider: { url: provider.url } } },
  },
  {
    label: 'A wrong type',
    description:
      'The number of seconds is a word. The check of the config finds it before the start. Without the check, the plugin fails when it reads the key.',
    file: { status: { provider, refreshSeconds: 'often', services } },
  },
  {
    label: 'A missing key',
    description: 'The provider has a token and no address. The address is required.',
    file: { status: { provider: { apiToken: provider.apiToken }, services } },
  },
  {
    label: 'No key of the plugin',
    description:
      'The plugin is installed, and nobody wrote its config. The whole key is optional, so this is a valid config, and the page says what to do.',
    file: {},
  },
  {
    label: 'Config of the page',
    description:
      'Two more lines are for one extension, the page: a title, which every page has, and "compact", which this page added. They are under app.extensions, not under the key of the plugin.',
    file: {
      app: {
        extensions: [{ 'page:status': { config: { title: 'Service status', compact: true } } }],
      },
      status: { provider, refreshSeconds: 30, services },
    },
  },
];

/** The entries of `app.extensions` in a file. They always reach the app in the browser. */
export function extensionsOf(file: JsonObject): JsonValue[] {
  const app = file.app as JsonObject | undefined;
  return (app?.extensions as JsonValue[] | undefined) ?? [];
}

/** What the app in the browser gets of a file, with or without the schema of the plugin. */
export function browserConfig(file: JsonObject, hasSchema: boolean): JsonObject {
  const extensions = extensionsOf(file);
  return {
    ...(extensions.length > 0 && { app: { extensions } }),
    ...frontendPart(file, hasSchema ? statusSchema : undefined),
  };
}

/**
 * An app with the status plugin. The buttons above it are `app-config.yaml` files. The box
 * below the app does what the backend of a Backstage project does before it serves the app:
 * it checks the file with the schema of the plugin, and gives the browser only the keys
 * that the schema allows.
 */
export default function PluginConfigApp() {
  const [selected, setSelected] = useState(0);
  const [hasSchema, setHasSchema] = useState(true);
  const id = useId();
  const { file } = files[selected];

  const forBrowser = useMemo(() => browserConfig(file, hasSchema), [file, hasSchema]);
  const extensions = useMemo(() => extensionsOf(file), [file]);
  // The app gets `app.extensions` from the prop of that name.
  const pluginConfig = useMemo(() => {
    const { app: _, ...rest } = forBrowser;
    return rest;
  }, [forBrowser]);
  const errors = useMemo(
    () => (hasSchema ? checkConfig(file, statusSchema) : []),
    [file, hasSchema],
  );

  return (
    <div>
      <ConfigChoices
        label="The app-config.yaml of the app"
        choices={files}
        selected={selected}
        onSelect={setSelected}
        config={Object.keys(file).length > 0 ? file : undefined}
      />
      <div className="border-b border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-950">
        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={hasSchema}
            onChange={(event) => setHasSchema(event.target.checked)}
          />
          The package of the plugin has a config schema
        </label>
      </div>
      <EmbeddedBackstageApp
        key={`${selected}-${hasSchema}`}
        title="Status portal"
        features={features}
        extensions={extensions}
        config={pluginConfig}
        initialPath="/status"
      />
      <div className="grid gap-4 border-t border-slate-200 bg-white p-4 text-sm text-slate-700 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <div>
          <p id={`${id}-check`} className="font-medium">
            The check of the config
          </p>
          {errors.length === 0 ? (
            <p role="status" aria-labelledby={`${id}-check`} className="mt-2">
              {hasSchema
                ? 'The config is valid.'
                : 'The config is valid: without a schema, there is nothing to check.'}
            </p>
          ) : (
            <ul
              role="alert"
              aria-labelledby={`${id}-check`}
              className="mt-2 list-disc space-y-1 pl-5 text-red-700 dark:text-red-400"
            >
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p id={`${id}-browser`} className="font-medium">
            What the app in the browser gets
          </p>
          {Object.keys(forBrowser).length === 0 ? (
            <p role="note" aria-labelledby={`${id}-browser`} className="mt-2">
              Nothing of this file.
            </p>
          ) : (
            <pre
              aria-labelledby={`${id}-browser`}
              className="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {toYaml(forBrowser)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
