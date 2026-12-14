import type { PluginWrapperApi } from '@backstage/frontend-plugin-api';

/** Says for every plugin what `getPluginWrapper` returns: a component, or `undefined`. */
export function describeWrappers(api: PluginWrapperApi, pluginIds: string[]): string[] {
  return pluginIds.map((pluginId) => {
    // All wrappers of a plugin are one component. A plugin without a wrapper has none.
    const wrapper = api.getPluginWrapper(pluginId);
    return `${pluginId}: ${wrapper ? 'a component' : 'undefined'}`;
  });
}
