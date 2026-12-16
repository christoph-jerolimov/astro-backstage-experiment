import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { RiRestaurantLine } from '@remixicon/react';
import { LunchPage } from './LunchPage';
import { lunchTranslationRef } from './lunchTranslations';

const lunchPage = PageBlueprint.make({
  params: {
    path: '/',
    // A message as title: the header and the navigation follow the language as well.
    title: lunchTranslationRef('title'),
    icon: <RiRestaurantLine />,
    routeRef: createRouteRef(),
    loader: async () => <LunchPage />,
  },
});

export const lunchPlugin = createFrontendPlugin({
  pluginId: 'lunch',
  extensions: [lunchPage],
});
