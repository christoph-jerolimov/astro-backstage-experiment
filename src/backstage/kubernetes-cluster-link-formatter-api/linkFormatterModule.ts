import {
  ApiBlueprint,
  createFrontendModule,
  type ProfileInfoApi,
} from '@backstage/frontend-plugin-api';
import {
  DEFAULT_FORMATTER_NAME,
  getDefaultFormatters,
  KubernetesClusterLinkFormatter,
  kubernetesClusterLinkFormatterApiRef,
} from '@backstage/plugin-kubernetes-react';
import { EksConsoleLinksFormatter, ShopviewLinksFormatter } from './customFormatters';

/**
 * The formatter for GKE adds the Google account of the user to its links. The Kubernetes
 * plugin passes the Google auth API here. This app has no sign-in with Google, the profile
 * is an object.
 */
const googleProfile: ProfileInfoApi = {
  getProfile: async () => ({ email: 'ada@example.com' }),
};

/**
 * A module for the Kubernetes plugin that replaces its cluster link formatter API. The
 * extension needs the name of the one of the plugin, to have the same ID.
 */
export function linkFormatterModule(options: { withAppFormatters: boolean }) {
  return createFrontendModule({
    pluginId: 'kubernetes',
    extensions: [
      ApiBlueprint.make({
        name: 'cluster-link-formatter',
        params: (defineParams) =>
          defineParams({
            api: kubernetesClusterLinkFormatterApiRef,
            deps: {},
            factory: () =>
              new KubernetesClusterLinkFormatter({
                formatters: {
                  ...getDefaultFormatters({ googleAuthApi: googleProfile }),
                  ...(options.withAppFormatters && {
                    // A name of Backstage replaces a formatter, a new name adds one.
                    eks: new EksConsoleLinksFormatter(),
                    shopview: new ShopviewLinksFormatter(),
                  }),
                },
                defaultFormatterName: DEFAULT_FORMATTER_NAME,
              }),
          }),
      }),
    ],
  });
}
