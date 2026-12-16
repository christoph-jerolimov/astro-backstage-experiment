import type { SwappableComponentRef, SwappableComponentsApi } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { inspectComponent } from './inspectComponent';

const component = { ref: { id: 'bakery.price-tag' } as SwappableComponentRef };

describe('inspectComponent', () => {
  it('has the ID of the ref, and sees an API that keeps one component per ref', () => {
    const components = new Map<string, () => null>();
    const api: SwappableComponentsApi = {
      getComponent: (ref) => {
        if (!components.has(ref.id)) components.set(ref.id, () => null);
        return components.get(ref.id)!;
      },
    };
    expect(inspectComponent(api, component)).toEqual({
      id: 'bakery.price-tag',
      sameForEveryCall: true,
    });
  });

  it('sees an API that creates a component for every call', () => {
    const api: SwappableComponentsApi = { getComponent: () => () => null };
    expect(inspectComponent(api, component).sameForEveryCall).toBe(false);
  });
});
