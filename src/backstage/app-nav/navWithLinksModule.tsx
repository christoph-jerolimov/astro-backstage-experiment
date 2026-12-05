import { coreExtensionData, createFrontendModule } from '@backstage/frontend-plugin-api';
import appPlugin from '@backstage/plugin-app';
import { Flex, Link } from '@backstage/ui';

/**
 * `app/nav` makes an item for every page. A link to another site is not a page. This override
 * calls the original factory and renders two links next to its navigation.
 */
const navWithLinks = appPlugin.getExtension('app/nav').override({
  factory(originalFactory) {
    const nav = originalFactory().get(coreExtensionData.reactElement);
    return [
      coreExtensionData.reactElement(
        <Flex align="center" gap="4">
          {nav}
          <nav aria-label="Other sites">
            <Flex gap="3">
              <Link href="https://backstage.io/docs" target="_blank" variant="body-small">
                Docs
              </Link>
              <Link href="https://backstage.io/plugins" target="_blank" variant="body-small">
                Plugins
              </Link>
            </Flex>
          </nav>
        </Flex>,
      ),
    ];
  },
});

export const navWithLinksModule = createFrontendModule({
  pluginId: 'app',
  extensions: [navWithLinks],
});
