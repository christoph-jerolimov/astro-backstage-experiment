import {
  coreExtensionData,
  createExtensionBlueprint,
  createExtensionDataRef,
  ExtensionBoundary,
} from '@backstage/frontend-plugin-api';
import type { JSX } from 'react';
import { z } from 'zod';

/** The header has three places: the start, the middle that takes the free space, and the end. */
export type HeaderItemPosition = 'start' | 'center' | 'end';

export interface HeaderItemParams {
  /** Where the item goes in the header, `end` by default. */
  position?: HeaderItemPosition;
  /** Loads the component of the item when the header is rendered. */
  loader: () => Promise<JSX.Element>;
}

/** What an item tells the header about itself, in addition to its React element. */
const positionDataRef = createExtensionDataRef<HeaderItemPosition>().with({
  id: 'header.item.position',
});

/**
 * A blueprint for the items of the header of the app: a logo, a search field, a menu for the
 * user. Plugins create an item with `HeaderItemBlueprint.make({ params })`.
 */
export const HeaderItemBlueprint = createExtensionBlueprint({
  kind: 'header-item',
  // The `headerItems` input of the layout, see `headerLayoutModule.tsx`.
  attachTo: { id: 'app/layout', input: 'headerItems' },
  output: [coreExtensionData.reactElement, positionDataRef],
  // An app can move an item in its `app-config.yaml`.
  configSchema: {
    position: z.enum(['start', 'center', 'end']).optional(),
  },
  dataRefs: {
    position: positionDataRef,
  },
  *factory(params: HeaderItemParams, { config, node }) {
    yield positionDataRef(config.position ?? params.position ?? 'end');
    // The boundary loads the item lazily. An error in one item stays in that item, and is
    // reported for the plugin that the item is from.
    yield coreExtensionData.reactElement(ExtensionBoundary.lazy(node, params.loader));
  },
});
