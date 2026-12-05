import {
  coreApis,
  createFrontendModule,
  useApi,
  useAppLocation,
} from '@backstage/frontend-plugin-api';
import {
  NavContentBlueprint,
  type NavContentComponentProps,
  type NavContentNavItem,
} from '@backstage/plugin-app-react';
import { ButtonLink, Flex } from '@backstage/ui';

function useIsActive(item: NavContentNavItem): boolean {
  const { pathname } = useAppLocation();
  const { matches } = useApi(coreApis.routeResolution).resolvePath({ pathname });
  return matches.some((match) => match.node === item.node);
}

/** A link with the icon and the title of a page. */
function NavLink(item: NavContentNavItem) {
  const active = useIsActive(item);
  return (
    <ButtonLink
      href={item.href}
      size="small"
      variant={active ? 'secondary' : 'tertiary'}
      iconStart={item.icon ?? undefined}
      aria-current={active ? 'page' : undefined}
    >
      {item.title}
    </ButtonLink>
  );
}

/** A link that only shows the icon of a page. */
function IconLink(item: NavContentNavItem) {
  const active = useIsActive(item);
  return (
    <ButtonLink
      href={item.href}
      size="small"
      variant={active ? 'secondary' : 'tertiary'}
      iconStart={item.icon ?? undefined}
      aria-label={item.title}
      aria-current={active ? 'page' : undefined}
    />
  );
}

function Separator() {
  return (
    <div role="separator" style={{ width: 1, height: 20, background: 'var(--bui-border-1)' }} />
  );
}

/**
 * The navigation of the app. `navItems` has an item for every page with a route ref and an
 * icon: `take` picks single pages by the ID of their extension, `rest` returns all others.
 */
function PortalNav({ navItems }: NavContentComponentProps) {
  const home = navItems.take('page:home');
  const settings = navItems.take('page:settings');
  // The pages of all plugins this navigation doesn't know by name, in alphabetical order.
  const others = navItems.withComponent(NavLink).rest({ sortBy: 'title' });
  return (
    <nav aria-label="App navigation">
      <Flex gap="1" align="center">
        {home && <IconLink {...home} />}
        <Separator />
        {others}
        <Separator />
        {settings && <IconLink {...settings} />}
      </Flex>
    </nav>
  );
}

const portalNav = NavContentBlueprint.make({
  params: { component: PortalNav },
});

/** The navigation can only be replaced in the `app` plugin, with a module. */
export const portalNavModule = createFrontendModule({
  pluginId: 'app',
  extensions: [portalNav],
});
