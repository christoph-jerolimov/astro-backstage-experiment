import type { JsonObject } from '@backstage/types';
import type { ConfigChoice } from '../embedded/ConfigChoices';

export interface Layout extends ConfigChoice {
  /** The config of the extension `page:home`. Without one, the entry is not in the config. */
  config?: JsonObject;
}

/** Home pages that differ only in the config of the app. */
export const layouts: Layout[] = [
  {
    label: 'Search and links',
    description: 'Two widgets below each other, each as wide as the page.',
    config: {
      defaultConfig: [
        { component: 'HomePageSearchBar', column: 0, row: 0, width: 12, height: 2 },
        { component: 'HomePageToolkit', column: 0, row: 2, width: 12, height: 3 },
      ],
    },
  },
  {
    label: 'A search that stays',
    description:
      'The search field is fixed: in the edit mode, a user can not move, resize or delete it.',
    config: {
      defaultConfig: [
        {
          component: 'HomePageSearchBar',
          column: 0,
          row: 0,
          width: 12,
          height: 2,
          movable: false,
          resizable: false,
          deletable: false,
        },
        { component: 'HomePageStarredEntities', column: 0, row: 2, width: 6, height: 3 },
        { component: 'HomePageRecentlyVisited', column: 6, row: 2, width: 6, height: 3 },
      ],
    },
  },
  {
    label: 'No default',
    description: 'Without a default, the page is empty until the user adds widgets.',
  },
];
