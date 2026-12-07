import {
  AppRootElementBlueprint,
  coreApis,
  createFrontendModule,
  useApi,
} from '@backstage/frontend-plugin-api';
import { useEffect } from 'react';

export interface AttachedExtension {
  id: string;
  pluginId: string;
  /** False for an extension that the app turned off. */
  enabled: boolean;
}

/** The extensions that are attached to the inputs of one extension, by the name of the input. */
export type AttachedByInput = Record<string, AttachedExtension[]>;

/**
 * A module of the app that reads the tree of extensions, and reports what is attached to
 * the inputs of one extension. The panel below the app of the post shows it.
 */
export function inputReporterModule(
  extensionId: string,
  report: (attached: AttachedByInput) => void,
) {
  function InputReporter() {
    const appTreeApi = useApi(coreApis.appTree);

    useEffect(() => {
      const node = appTreeApi.getTree().tree.nodes.get(extensionId);
      const attached: AttachedByInput = {};
      for (const [input, children] of node?.edges.attachments ?? []) {
        attached[input] = children.map((child) => ({
          id: child.spec.id,
          pluginId: child.spec.plugin.pluginId,
          enabled: !child.spec.disabled,
        }));
      }
      report(attached);
    }, [appTreeApi]);

    return null;
  }

  return createFrontendModule({
    pluginId: 'app',
    extensions: [
      AppRootElementBlueprint.make({
        name: 'input-reporter',
        params: { element: <InputReporter /> },
      }),
    ],
  });
}
