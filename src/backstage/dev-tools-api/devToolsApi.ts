import { createApiRef } from '@backstage/frontend-plugin-api';
import type {
  ConfigInfo,
  DevToolsInfo,
  ExternalDependency,
} from '@backstage/plugin-devtools-common';
import type { ScheduledTasks, TriggerScheduledTask } from '@backstage/plugin-devtools-common/alpha';

/**
 * The type of the DevTools API. `@backstage/plugin-devtools` does not export it, this is a
 * copy of the interface in the source of the plugin.
 */
export interface DevToolsApi {
  getConfig(): Promise<ConfigInfo | undefined>;
  getExternalDependencies(): Promise<ExternalDependency[] | undefined>;
  getInfo(): Promise<DevToolsInfo | undefined>;
  getScheduledTasksByPlugin(plugin: string): Promise<ScheduledTasks>;
  triggerScheduledTask(plugin: string, taskId: string): Promise<TriggerScheduledTask>;
  cancelScheduledTask(plugin: string, taskId: string): Promise<void>;
}

/**
 * The plugin does not export its API ref either. An app looks up an API by the ID of the
 * ref, so a ref with the same ID stands for the same API.
 */
export const devToolsApiRef = createApiRef<DevToolsApi>().with({
  id: 'plugin.devtools.service',
  pluginId: 'devtools',
});
