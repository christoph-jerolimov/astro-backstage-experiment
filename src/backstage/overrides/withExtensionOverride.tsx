import { coreExtensionData, createFrontendModule } from '@backstage/frontend-plugin-api';
import { Alert, Box } from '@backstage/ui';
import { statusPlugin } from './statusPlugin';

/**
 * Changes an extension of the plugin. `getExtension` finds it by its ID, and `override`
 * makes a copy with another factory. The factory calls the original one and keeps
 * everything that it made: the path, the title and the route. It only wraps the element.
 */
const pageWithNotice = statusPlugin.getExtension('page:status').override({
  *factory(originalFactory) {
    const original = originalFactory();
    for (const data of original) {
      if (data.id !== coreExtensionData.reactElement.id) {
        yield data;
      }
    }
    yield coreExtensionData.reactElement(
      <>
        <Box px="4" pt="4">
          <Alert status="info" icon title="Maintenance on Saturday from 8 to 10." />
        </Box>
        {original.get(coreExtensionData.reactElement)}
      </>,
    );
  },
});

/** An override is installed with a module for the plugin of the extension. */
export const extensionModule = createFrontendModule({
  pluginId: 'status',
  extensions: [pageWithNotice],
});
