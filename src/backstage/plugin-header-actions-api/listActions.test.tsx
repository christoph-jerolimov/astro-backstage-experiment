import type { PluginHeaderActionsApi } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { describeActions, listActions } from './listActions';

const trigger = <button key="trigger">Trigger</button>;
const cancel = <button key="cancel">Cancel</button>;

const api: PluginHeaderActionsApi = {
  getPluginHeaderActions: (pluginId) => (pluginId === 'builds' ? [trigger, null, cancel] : []),
};

describe('listActions', () => {
  it('returns the actions of every plugin in the order of the API, without the empty ones', () => {
    const list = listActions(api, ['builds', 'catalog']);
    expect(list).toEqual([
      { pluginId: 'builds', actions: [trigger, cancel] },
      { pluginId: 'catalog', actions: [] },
    ]);
    expect(list.map(describeActions)).toEqual(['builds: 2 actions', 'catalog: 0 actions']);
    expect(describeActions({ pluginId: 'docs', actions: [trigger] })).toBe('docs: 1 action');
  });
});
