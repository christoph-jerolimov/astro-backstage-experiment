import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SwappableComponentBlueprint } from '@backstage/plugin-app-react';
import { Text } from '@backstage/ui';
import { StateBadge, type StateBadgeProps } from './statusPlugin';

const words = { up: 'works', slow: 'is slow', down: 'is broken' };
const colors = { up: 'success', slow: 'warning', down: 'danger' } as const;

function ColoredState({ state }: StateBadgeProps) {
  return (
    <Text as="span" color={colors[state]} weight="bold">
      {words[state]}
    </Text>
  );
}

/**
 * Replaces a component that the plugin made swappable. The new one gets the same props, and
 * is used wherever the plugin renders `<StateBadge />`. Swappable components are extensions
 * of the `app` plugin.
 */
export const componentModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    SwappableComponentBlueprint.make({
      name: 'status-state-badge',
      params: (defineParams) =>
        defineParams({
          component: StateBadge,
          loader: () => ColoredState,
        }),
    }),
  ],
});
