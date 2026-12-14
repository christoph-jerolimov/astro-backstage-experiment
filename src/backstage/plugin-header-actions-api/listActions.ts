import type { PluginHeaderActionsApi } from '@backstage/frontend-plugin-api';
import type { JSX } from 'react';

export interface PluginActions {
  pluginId: string;
  /** The actions of the plugin that render something. */
  actions: JSX.Element[];
}

/**
 * Asks the API for the header actions of some plugins. The API has no method that lists the
 * plugins with actions, the caller must know the IDs.
 */
export function listActions(api: PluginHeaderActionsApi, pluginIds: string[]): PluginActions[] {
  return pluginIds.map((pluginId) => ({
    pluginId,
    // The type of the API allows `null` in the array.
    actions: api.getPluginHeaderActions(pluginId).filter((action) => action !== null),
  }));
}

export function describeActions({ pluginId, actions }: PluginActions): string {
  const count = actions.length === 1 ? '1 action' : `${actions.length} actions`;
  return `${pluginId}: ${count}`;
}
