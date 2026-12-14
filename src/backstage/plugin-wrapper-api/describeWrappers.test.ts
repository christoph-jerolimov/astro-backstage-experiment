import type { PluginWrapperApi } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { describeWrappers } from './describeWrappers';

const Wrapper = () => null;

const api: PluginWrapperApi = {
  getRootWrapper: () => Wrapper,
  getPluginWrapper: (pluginId) => (pluginId === 'counter' ? Wrapper : undefined),
};

describe('describeWrappers', () => {
  it('tells the plugins with a wrapper from the ones without', () => {
    expect(describeWrappers(api, ['counter', 'lab'])).toEqual([
      'counter: a component',
      'lab: undefined',
    ]);
    expect(describeWrappers(api, [])).toEqual([]);
  });
});
