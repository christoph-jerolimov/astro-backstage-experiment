import type { SwappableComponentRef, SwappableComponentsApi } from '@backstage/frontend-plugin-api';

export interface ComponentInfo {
  /** The ID of the ref, the API finds the replacement of the app with it. */
  id: string;
  /** Whether two calls with the same ref return the same function. */
  sameForEveryCall: boolean;
}

/** Asks the API twice for the implementation of a swappable component. */
export function inspectComponent(
  api: SwappableComponentsApi,
  component: { ref: SwappableComponentRef<any, any> },
): ComponentInfo {
  const first = api.getComponent(component.ref);
  const second = api.getComponent(component.ref);
  return { id: component.ref.id, sameForEveryCall: first === second };
}
