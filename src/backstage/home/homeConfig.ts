import type { JsonValue } from '@backstage/types';

/**
 * Entries for `app.extensions` that turn off the widgets of the home plugin that need a
 * backend or show the current time, and that give the toolkit widget its links.
 */
export const smallHome: JsonValue[] = [
  { 'home-page-widget:home/random-joke': false },
  { 'home-page-widget:home/starred-entities': false },
  { 'home-page-widget:home/most-visited': false },
  { 'home-page-widget:home/recently-visited': false },
  { 'home-page-widget:home/world-clock': false },
  {
    'home-page-widget:home/toolkit': {
      config: {
        tools: [
          { label: 'Backstage', url: 'https://backstage.io' },
          { label: 'Astro', url: 'https://astro.build' },
        ],
      },
    },
  },
];

/** The path of the page of the home plugin, to start an app there. */
export const homePath = '/home';
