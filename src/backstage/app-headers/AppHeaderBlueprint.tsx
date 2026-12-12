import {
  coreExtensionData,
  createExtensionBlueprint,
  ExtensionBoundary,
} from '@backstage/frontend-plugin-api';
import type { JSX } from 'react';

export interface AppHeaderParams {
  /** The header. It is rendered once, above the navigation and the content of the app. */
  element: JSX.Element;
}

/**
 * A blueprint for headers of the app: the bar with the name of the app, a warning, a note
 * about the environment. An app can have any number of them, from any plugin.
 */
export const AppHeaderBlueprint = createExtensionBlueprint({
  kind: 'app-header',
  // The `headers` input of the layout, see `headerLayoutModule.tsx`.
  attachTo: { id: 'app/layout', input: 'headers' },
  output: [coreExtensionData.reactElement],
  *factory(params: AppHeaderParams, { node }) {
    // The boundary gives the header the context of its plugin. An error in a header is
    // reported to the error API of the app, the other headers and the pages stay.
    yield coreExtensionData.reactElement(
      <ExtensionBoundary node={node} errorPresentation="error-api">
        {params.element}
      </ExtensionBoundary>,
    );
  },
});
