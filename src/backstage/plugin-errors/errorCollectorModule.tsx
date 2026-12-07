import {
  AppRootElementBlueprint,
  coreApis,
  createFrontendModule,
  useApi,
} from '@backstage/frontend-plugin-api';
import { useEffect } from 'react';

export interface CollectedError {
  message: string;
  /** True for an error that its plugin already showed to the user. */
  hidden: boolean;
}

/**
 * A module of the app that collects every error of the error API, the hidden ones too. A
 * real one sends them to a service like Sentry. This one gives them to a function.
 */
export function errorCollectorModule(collect: (error: CollectedError) => void) {
  function ErrorCollector() {
    const errorApi = useApi(coreApis.error);

    useEffect(() => {
      const subscription = errorApi
        .error$()
        .subscribe(({ error, context }) =>
          collect({ message: error.message, hidden: context?.hidden ?? false }),
        );
      return () => subscription.unsubscribe();
    }, [errorApi]);

    // The element is in the app all the time, and draws nothing.
    return null;
  }

  return createFrontendModule({
    pluginId: 'app',
    extensions: [
      AppRootElementBlueprint.make({
        name: 'error-collector',
        params: { element: <ErrorCollector /> },
      }),
    ],
  });
}
