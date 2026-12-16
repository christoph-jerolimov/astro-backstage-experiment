import {
  FeatureFlagState,
  type FeatureFlag,
  type FeatureFlagsApi,
  type FeatureFlagsSaveOptions,
} from '@backstage/frontend-plugin-api';

/**
 * The rules of the default implementation for the name of a flag: 3 to 150 characters,
 * lowercase letters, numbers and hyphens, with a letter first.
 */
export function checkFlagName(name: string): void {
  if (name.length < 3 || name.length > 150) {
    throw new Error(`The name '${name}' must have 3 to 150 characters.`);
  }
  if (!/^[a-z]+[a-z0-9-]+$/.test(name)) {
    throw new Error(
      `The name '${name}' must start with a lowercase letter, and only have lowercase letters, numbers and hyphens.`,
    );
  }
}

/**
 * A feature flags API that keeps the flags in memory. The default implementation keeps them
 * in the `localStorage` of the browser, which all apps of a site share. An app with this
 * one starts with all flags off, every time.
 */
export class MemoryFeatureFlags implements FeatureFlagsApi {
  private readonly registered: FeatureFlag[] = [];
  private readonly states = new Map<string, FeatureFlagState>();

  registerFlag(flag: FeatureFlag): void {
    checkFlagName(flag.name);
    // The same name twice would be two switches for one flag.
    if (!this.registered.some((earlier) => earlier.name === flag.name)) {
      this.registered.push(flag);
    }
  }

  getRegisteredFlags(): FeatureFlag[] {
    return [...this.registered];
  }

  isActive(name: string): boolean {
    return this.states.get(name) === FeatureFlagState.Active;
  }

  save({ states, merge }: FeatureFlagsSaveOptions): void {
    // Without `merge` the new states are all there is: every other flag is off after it.
    if (!merge) this.states.clear();
    for (const [name, state] of Object.entries(states)) {
      this.states.set(name, state);
    }
  }
}
