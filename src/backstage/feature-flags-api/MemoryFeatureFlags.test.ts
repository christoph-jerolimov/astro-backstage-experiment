import { FeatureFlagState } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { MemoryFeatureFlags } from './MemoryFeatureFlags';

const { Active, None } = FeatureFlagState;

describe('MemoryFeatureFlags', () => {
  it('lists the registered flags once, and gives a copy of the list', () => {
    const api = new MemoryFeatureFlags();
    api.registerFlag({ name: 'labs-greeting', pluginId: 'labs', description: 'A greeting' });
    api.registerFlag({ name: 'labs-greeting', pluginId: 'other' });
    api.registerFlag({ name: 'reports-export', pluginId: 'reports' });

    expect(api.getRegisteredFlags()).toEqual([
      { name: 'labs-greeting', pluginId: 'labs', description: 'A greeting' },
      { name: 'reports-export', pluginId: 'reports' },
    ]);
    api.getRegisteredFlags().pop();
    expect(api.getRegisteredFlags()).toHaveLength(2);
  });

  it('rejects names that the default implementation rejects', () => {
    const api = new MemoryFeatureFlags();
    const register = (name: string) => () => api.registerFlag({ name, pluginId: 'labs' });

    expect(register('ab')).toThrow('must have 3 to 150 characters');
    expect(register('a'.repeat(151))).toThrow('must have 3 to 150 characters');
    expect(register('Labs')).toThrow('must start with a lowercase letter');
    expect(register('2fast')).toThrow('must start with a lowercase letter');
    expect(register('labs_greeting')).toThrow('only have lowercase letters');
    expect(register('release-2026')).not.toThrow();
    expect(api.getRegisteredFlags().map((flag) => flag.name)).toEqual(['release-2026']);
  });

  it('merges the saved states, or replaces all of them', () => {
    const api = new MemoryFeatureFlags();
    expect(api.isActive('labs-greeting')).toBe(false);

    api.save({ states: { 'labs-greeting': Active } });
    api.save({ states: { 'labs-stats': Active }, merge: true });
    expect(api.isActive('labs-greeting')).toBe(true);
    expect(api.isActive('labs-stats')).toBe(true);

    api.save({ states: { 'labs-greeting': None }, merge: true });
    expect(api.isActive('labs-greeting')).toBe(false);
    expect(api.isActive('labs-stats')).toBe(true);

    // A flag that is not in the states of a save without `merge` is off after it.
    api.save({ states: { 'labs-greeting': Active } });
    expect(api.isActive('labs-greeting')).toBe(true);
    expect(api.isActive('labs-stats')).toBe(false);

    api.save({ states: {} });
    expect(api.isActive('labs-greeting')).toBe(false);
  });

  it('takes the state of a flag that nobody registered', () => {
    const api = new MemoryFeatureFlags();
    api.save({ states: { 'not-registered': Active } });
    expect(api.isActive('not-registered')).toBe(true);
    expect(api.getRegisteredFlags()).toEqual([]);
  });
});
