import {
  coreApis,
  createFrontendModule,
  createFrontendPlugin,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Alert, Button, Flex, Text } from '@backstage/ui';
import { RiBox3Line } from '@remixicon/react';
import { useState } from 'react';
import { AppHeaderBlueprint } from './AppHeaderBlueprint';

/** The header that most apps have: a logo and the name of the app. */
function ApplicationHeader() {
  const title = useApi(coreApis.config).getOptionalString('app.title') ?? 'Backstage';
  return (
    <Flex role="banner" align="center" gap="2" px="4" py="3" bg="neutral">
      <RiBox3Line aria-hidden />
      <Text as="span" variant="title-x-small" weight="bold">
        {title}
      </Text>
    </Flex>
  );
}

/** A header is a component with state like any other. This one is gone after a click. */
function MaintenanceWarning() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) {
    return null;
  }
  return (
    <Alert
      role="alert"
      status="warning"
      icon
      title="The catalog is read-only on Friday from 18:00 to 20:00 UTC."
      customActions={
        <Button size="small" variant="tertiary" onPress={() => setDismissed(true)}>
          Dismiss
        </Button>
      }
    />
  );
}

/** A line that says which installation of the app this is. */
function EnvironmentNote() {
  return (
    <Flex
      role="note"
      aria-label="Environment"
      justify="center"
      px="4"
      py="1"
      style={{ background: 'var(--bui-bg-warning)', color: 'var(--bui-fg-warning)' }}
    >
      <Text as="span" variant="body-small" weight="bold">
        Staging: the data of this app is reset every night
      </Text>
    </Flex>
  );
}

/** In a module for the `app` plugin, the ID of this extension is `app-header:app`. */
export const applicationHeaderModule = createFrontendModule({
  pluginId: 'app',
  extensions: [AppHeaderBlueprint.make({ params: { element: <ApplicationHeader /> } })],
});

/** `app-header:maintenance`. A plugin with pages would have its header next to them. */
export const maintenancePlugin = createFrontendPlugin({
  pluginId: 'maintenance',
  extensions: [AppHeaderBlueprint.make({ params: { element: <MaintenanceWarning /> } })],
});

/** `app-header:environment` */
export const environmentPlugin = createFrontendPlugin({
  pluginId: 'environment',
  extensions: [AppHeaderBlueprint.make({ params: { element: <EnvironmentNote /> } })],
});
