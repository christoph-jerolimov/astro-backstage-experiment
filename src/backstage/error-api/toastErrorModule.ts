import { UnhandledErrorForwarder } from '@backstage/core-app-api';
import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { ToastErrorApi } from './toastErrorApi';

/**
 * Replaces the error API of the app. The extension has the name of the one that the `app`
 * plugin brings, `api:app/error`, so it takes its place.
 */
export const toastErrorModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'error',
      params: (defineParams) =>
        defineParams({
          api: coreApis.error,
          deps: { toastApi: coreApis.toast },
          factory: ({ toastApi }) => {
            const errorApi = new ToastErrorApi({
              toastApi,
              title: 'Something went wrong',
              quietNames: ['AbortError'],
            });
            // The default error API does this too: a promise that nobody catches is posted.
            UnhandledErrorForwarder.forward(errorApi, { hidden: false });
            return errorApi;
          },
        }),
    }),
  ],
});
