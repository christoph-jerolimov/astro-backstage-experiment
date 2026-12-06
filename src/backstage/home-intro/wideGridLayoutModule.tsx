import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { CustomHomepageGrid } from '@backstage/plugin-home';
import {
  HomePageLayoutBlueprint,
  type HomePageLayoutProps,
} from '@backstage/plugin-home-react/alpha';
import { Fragment } from 'react';

/**
 * The grid of the home plugin, as its default layout renders it, with one difference: twelve
 * columns from a width of 600 pixels. The default has six columns below 960 pixels and ten
 * below 1280, which is right for a browser window and too few for the frame of a post.
 */
function WideGridLayout({ widgets, defaultConfig }: HomePageLayoutProps) {
  const config = defaultConfig?.map(({ column, row, ...item }) => ({ ...item, x: column, y: row }));
  return (
    <article style={{ padding: 24 }}>
      <CustomHomepageGrid config={config} cols={{ xl: 12, lg: 12, md: 12, sm: 12, xs: 4, xxs: 2 }}>
        {widgets.map((widget, index) => (
          <Fragment key={widget.name ?? index}>{widget.component}</Fragment>
        ))}
      </CustomHomepageGrid>
    </article>
  );
}

/** The home page accepts a layout only from its own plugin, so this is a module for it. */
export const wideGridLayoutModule = createFrontendModule({
  pluginId: 'home',
  extensions: [
    HomePageLayoutBlueprint.make({
      params: {
        loader: async () => WideGridLayout,
      },
    }),
  ],
});
