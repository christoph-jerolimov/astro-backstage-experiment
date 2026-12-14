import type { JsonObject } from '@backstage/types';

/** What the `app-config.yaml` of the app has for the shop plugin. */
export const shopConfig: JsonObject = {
  shop: {
    name: 'Corner shop',
    tables: 12,
    products: [
      { name: 'Espresso', price: 2.4 },
      { name: 'Flat white', price: 3.8 },
      { name: 'Cinnamon bun', price: 3.2, soldOut: true },
    ],
  },
};
