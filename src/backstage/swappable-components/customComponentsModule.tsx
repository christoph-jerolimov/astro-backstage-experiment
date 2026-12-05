import {
  createFrontendModule,
  ErrorDisplay,
  NotFoundErrorPage,
  Progress,
  type ErrorDisplayProps,
} from '@backstage/frontend-plugin-api';
import { SwappableComponentBlueprint } from '@backstage/plugin-app-react';
import { Alert, Box, Button, ButtonLink, Flex, Text } from '@backstage/ui';
import { RiSeedlingLine } from '@remixicon/react';
import { EmptyState, type EmptyStateProps } from './playgroundPlugin';

function CustomProgress() {
  return (
    <Box p="4">
      <Text as="p" color="secondary" role="status">
        One moment, the page is on its way…
      </Text>
    </Box>
  );
}

function CustomNotFoundErrorPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Text as="h1" variant="title-small">
          This page took a wrong turn.
        </Text>
        <ButtonLink href="/" variant="secondary">
          Back to the start
        </ButtonLink>
      </Flex>
    </Box>
  );
}

function CustomErrorDisplay({ plugin, error, resetError }: ErrorDisplayProps) {
  return (
    <Box p="4">
      <Alert
        role="alert"
        status="danger"
        icon
        title={`The ${plugin?.pluginId} plugin failed: ${error.message}`}
        customActions={
          <Button size="small" variant="secondary" onPress={resetError}>
            Try again
          </Button>
        }
      />
    </Box>
  );
}

function CustomEmptyState({ message }: EmptyStateProps) {
  return (
    <Flex align="center" gap="2">
      <RiSeedlingLine aria-hidden />
      <Text as="p" weight="bold">
        {message} Plant the first one!
      </Text>
    </Flex>
  );
}

/**
 * The `app` plugin has an extension for each of the three components of the framework. An
 * extension with the same name replaces it, and with it the component in the whole app.
 */
const progress = SwappableComponentBlueprint.make({
  name: 'core-progress',
  params: (defineParams) =>
    defineParams({
      component: Progress,
      loader: () => CustomProgress,
    }),
});

const notFoundErrorPage = SwappableComponentBlueprint.make({
  name: 'core-not-found-error-page',
  params: (defineParams) =>
    defineParams({
      component: NotFoundErrorPage,
      loader: () => CustomNotFoundErrorPage,
    }),
});

const errorDisplay = SwappableComponentBlueprint.make({
  name: 'core-error-display',
  params: (defineParams) =>
    defineParams({
      component: ErrorDisplay,
      // A loader can also return a promise, to load the component when it is rendered.
      loader: async () => CustomErrorDisplay,
    }),
});

/** Replaces the swappable component of the playground plugin. */
const emptyState = SwappableComponentBlueprint.make({
  name: 'playground-empty-state',
  params: (defineParams) =>
    defineParams({
      component: EmptyState,
      loader: () => CustomEmptyState,
    }),
});

/** Swappable components can only be replaced in the `app` plugin, with a module. */
export const customComponentsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [progress, notFoundErrorPage, errorDisplay, emptyState],
});
