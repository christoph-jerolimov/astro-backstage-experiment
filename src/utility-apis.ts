/** A page of the documentation at https://backstage.io/docs/. */
export interface DocsPage {
  title: string;
  /** The path below https://backstage.io/docs/. */
  path: string;
}

export interface UtilityApiRef {
  /** How code refers to the API ref, `coreApis.config` or `catalogApiRef`. */
  name: string;
  /** The deprecated export of a core API ref, `configApiRef`. */
  alias?: string;
  /** The ID of the API ref. */
  id: string;
  /** The page of the ref below https://backstage.io/api/stable/. */
  docs?: string;
  /** What sets the ref apart from the others of its API. */
  note?: string;
}

export type UtilityApiGroup =
  | 'core'
  | 'internal'
  | 'deprecated'
  | 'auth'
  | 'integrations'
  | 'catalog'
  | 'kubernetes'
  | 'scaffolder'
  | 'techdocs'
  | 'plugins';

/** A utility API of Backstage that has a post in this blog. */
export interface UtilityApi {
  /** The ID of the post about the API. */
  post: string;
  group: UtilityApiGroup;
  /** The API refs of the API. Only the APIs of the auth providers have more than one. */
  refs: UtilityApiRef[];
  /** The TypeScript type of the API. */
  type: string;
  /** The page of the type below https://backstage.io/api/stable/. */
  typeDocs?: string;
  /** More types that the API ref combines with `type`. */
  moreTypes?: { name: string; docs: string }[];
  /** The package, or the entry point of a package, that exports the API ref. */
  packageName: string;
  /** The file with the type of the API, in the repository of Backstage. */
  source: string;
  /** What the API is for, in a few words. */
  summary: string;
  /** The page of the official documentation that is closest to the API. */
  docs?: DocsPage;
}

export const API_DOCS_URL = 'https://backstage.io/api/stable/';
export const DOCS_URL = 'https://backstage.io/docs/';
export const SOURCE_URL = 'https://github.com/backstage/backstage/blob/master/';

/**
 * The utility APIs of Backstage that can be used with `useApi`: the ones of the framework and
 * the ones of its plugins. The overview post lists them by group, and every post about an
 * API shows its entry.
 */
export const utilityApis: UtilityApi[] = [
  {
    post: 'analytics-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.analytics',
        alias: 'analyticsApiRef',
        id: 'core.analytics',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'AnalyticsApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.AnalyticsApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/AnalyticsApi.ts',
    summary: 'Captures events about what users do in the app',
    docs: {
      title: 'Plugin Analytics',
      path: 'frontend-system/building-plugins/analytics',
    },
  },
  {
    post: 'app-history-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.appHistory',
        alias: 'appHistoryApiRef',
        id: 'core.app-history',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'AppHistoryApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.AppHistoryApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/routing/AppHistoryApi.ts',
    summary: 'The location of the app, and navigation without a router',
    docs: {
      title: 'Choose a Router for a Page',
      path: 'frontend-system/building-plugins/page-routers',
    },
  },
  {
    post: 'app-language-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.appLanguage',
        alias: 'appLanguageApiRef',
        id: 'core.applanguage',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'AppLanguageApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.AppLanguageApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/AppLanguageApi.ts',
    summary: 'The languages of the app, and the one that is selected',
    docs: {
      title: 'Internationalization',
      path: 'frontend-system/building-plugins/internationalization',
    },
  },
  {
    post: 'app-theme-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.appTheme',
        alias: 'appThemeApiRef',
        id: 'core.apptheme',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'AppThemeApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.AppThemeApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/AppThemeApi.ts',
    summary: 'The installed themes, and the one that is selected',
    docs: {
      title: 'Customize the look-and-feel of your App',
      path: 'getting-started/app-custom-theme',
    },
  },
  {
    post: 'app-tree-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.appTree',
        alias: 'appTreeApiRef',
        id: 'core.app-tree',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'AppTreeApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.AppTreeApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/AppTreeApi.ts',
    summary: 'The tree of extensions that the running app is made of',
    docs: {
      title: 'App Instances',
      path: 'frontend-system/architecture/app',
    },
  },
  {
    post: 'config-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.config',
        alias: 'configApiRef',
        id: 'core.config',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'ConfigApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.ConfigApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/ConfigApi.ts',
    summary: 'Reads the static configuration of the app',
    docs: {
      title: 'Reading Backstage Configuration',
      path: 'conf/reading',
    },
  },
  {
    post: 'dialog-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.dialog',
        alias: 'dialogApiRef',
        id: 'core.dialog.v2',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'DialogApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.DialogApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/DialogApi.ts',
    summary: 'Opens dialogs and waits for their result',
  },
  {
    post: 'discovery-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.discovery',
        alias: 'discoveryApiRef',
        id: 'core.discovery',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'DiscoveryApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.DiscoveryApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/DiscoveryApi.ts',
    summary: 'Finds the base URL of the backend of a plugin',
    docs: {
      title: 'Call Existing API',
      path: 'plugins/call-existing-api',
    },
  },
  {
    post: 'error-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.error',
        alias: 'errorApiRef',
        id: 'core.error',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'ErrorApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.ErrorApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/ErrorApi.ts',
    summary: 'Reports errors, and lets other parts of the app observe them',
    docs: {
      title: 'Utility APIs (old frontend system)',
      path: 'api/utility-apis',
    },
  },
  {
    post: 'feature-flags-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.featureFlags',
        alias: 'featureFlagsApiRef',
        id: 'core.featureflags',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'FeatureFlagsApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.FeatureFlagsApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/FeatureFlagsApi.ts',
    summary: 'Registers feature flags and tells if one is active',
    docs: {
      title: 'Feature Flags',
      path: 'frontend-system/building-plugins/feature-flags',
    },
  },
  {
    post: 'fetch-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.fetch',
        alias: 'fetchApiRef',
        id: 'core.fetch',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'FetchApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.FetchApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/FetchApi.ts',
    summary: 'A `fetch` that adds the token of the user to requests to the backend',
    docs: {
      title: 'Using the Backstage Proxy from Within a Plugin',
      path: 'tutorials/using-backstage-proxy-within-plugin',
    },
  },
  {
    post: 'icons-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.icons',
        alias: 'iconsApiRef',
        id: 'core.icons.v2',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'IconsApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.IconsApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/IconsApi.ts',
    summary: 'Looks up the icons of the app by their key',
    docs: {
      title: 'Customizing Icons',
      path: 'conf/user-interface/icons',
    },
  },
  {
    post: 'identity-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.identity',
        alias: 'identityApiRef',
        id: 'core.identity',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'IdentityApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.IdentityApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/IdentityApi.ts',
    summary: 'Who is signed in: the user entity, the profile and the token',
    docs: {
      title: 'Authentication in Backstage',
      path: 'auth/',
    },
  },
  {
    post: 'route-resolution-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.routeResolution',
        alias: 'routeResolutionApiRef',
        id: 'core.route-resolution',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'RouteResolutionApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.RouteResolutionApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/RouteResolutionApi.ts',
    summary: 'Turns route refs into paths, and paths into extensions',
    docs: {
      title: 'Frontend Routes',
      path: 'frontend-system/architecture/routes',
    },
  },
  {
    post: 'storage-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.storage',
        alias: 'storageApiRef',
        id: 'core.storage',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'StorageApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.StorageApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/StorageApi.ts',
    summary: 'Stores settings of the user in buckets, and reports changes',
  },
  {
    post: 'toast-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.toast',
        alias: 'toastApiRef',
        id: 'core.toast',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'ToastApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.ToastApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/ToastApi.ts',
    summary: 'Shows short messages with a title, a status and links',
  },
  {
    post: 'translation-api',
    group: 'core',
    refs: [
      {
        name: 'coreApis.translation',
        alias: 'translationApiRef',
        id: 'core.translation',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'TranslationApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.TranslationApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/TranslationApi.ts',
    summary: 'Gives a plugin the messages in the language of the user',
    docs: {
      title: 'Internationalization',
      path: 'frontend-system/building-plugins/internationalization',
    },
  },
  {
    post: 'app-lifecycle-api',
    group: 'internal',
    refs: [
      {
        name: 'coreApis.internal.appLifecycle',
        alias: 'appLifecycleApiRef',
        id: 'core.app-lifecycle',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'AppLifecycleApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.AppLifecycleApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/AppLifecycleApi.ts',
    summary: 'Tells when the app has finished its startup',
    docs: {
      title: 'Consuming Utility APIs',
      path: 'frontend-system/utility-apis/consuming',
    },
  },
  {
    post: 'oauth-request-api',
    group: 'internal',
    refs: [
      {
        name: 'coreApis.internal.oauthRequest',
        alias: 'oauthRequestApiRef',
        id: 'core.oauthrequest',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'OAuthRequestApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.OAuthRequestApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/OAuthRequestApi.ts',
    summary: 'Collects the login requests of auth providers for one dialog',
    docs: {
      title: 'Authentication in Backstage',
      path: 'auth/',
    },
  },
  {
    post: 'plugin-header-actions-api',
    group: 'internal',
    refs: [
      {
        name: 'coreApis.internal.pluginHeaderActions',
        alias: 'pluginHeaderActionsApiRef',
        id: 'core.plugin-header-actions',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'PluginHeaderActionsApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.PluginHeaderActionsApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/PluginHeaderActionsApi.ts',
    summary: 'The actions for the header of the pages of a plugin',
    docs: {
      title: 'Common Extension Blueprints',
      path: 'frontend-system/building-plugins/common-extension-blueprints',
    },
  },
  {
    post: 'plugin-wrapper-api',
    group: 'internal',
    refs: [
      {
        name: 'coreApis.internal.pluginWrapper',
        alias: 'pluginWrapperApiRef',
        id: 'core.plugin-wrapper',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'PluginWrapperApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.PluginWrapperApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/PluginWrapperApi.ts',
    summary: 'The wrapper around all extensions of a plugin',
    docs: {
      title: 'Common Extension Blueprints',
      path: 'frontend-system/building-plugins/common-extension-blueprints',
    },
  },
  {
    post: 'swappable-components-api',
    group: 'internal',
    refs: [
      {
        name: 'coreApis.internal.swappableComponents',
        alias: 'swappableComponentsApiRef',
        id: 'core.swappable-components',
        docs: 'variables/_backstage_frontend-plugin-api.index.coreApis.html',
      },
    ],
    type: 'SwappableComponentsApi',
    typeDocs: 'interfaces/_backstage_frontend-plugin-api.index.SwappableComponentsApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/SwappableComponentsApi.ts',
    summary: 'Finds the implementation of a swappable component',
    docs: {
      title: 'Swappable components',
      path: 'frontend-system/building-plugins/swappable-components',
    },
  },
  {
    post: 'alert-api',
    group: 'deprecated',
    refs: [
      {
        name: 'alertApiRef',
        id: 'core.alert',
        docs: 'variables/_backstage_frontend-plugin-api.index.alertApiRef.html',
      },
    ],
    type: 'AlertApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.AlertApi.html',
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/AlertApi.ts',
    summary: 'The older API for messages, replaced by the toast API',
    docs: {
      title: 'Utility APIs (old frontend system)',
      path: 'api/utility-apis',
    },
  },
  {
    post: 'auth-provider-apis',
    group: 'auth',
    refs: [
      {
        name: 'googleAuthApiRef',
        id: 'core.auth.google',
        docs: 'variables/_backstage_frontend-plugin-api.index.googleAuthApiRef.html',
        note: 'Google, with OpenID Connect',
      },
      {
        name: 'githubAuthApiRef',
        id: 'core.auth.github',
        docs: 'variables/_backstage_frontend-plugin-api.index.githubAuthApiRef.html',
        note: 'GitHub',
      },
      {
        name: 'oktaAuthApiRef',
        id: 'core.auth.okta',
        docs: 'variables/_backstage_frontend-plugin-api.index.oktaAuthApiRef.html',
        note: 'Okta, with OpenID Connect',
      },
      {
        name: 'gitlabAuthApiRef',
        id: 'core.auth.gitlab',
        docs: 'variables/_backstage_frontend-plugin-api.index.gitlabAuthApiRef.html',
        note: 'GitLab, with OpenID Connect',
      },
      {
        name: 'microsoftAuthApiRef',
        id: 'core.auth.microsoft',
        docs: 'variables/_backstage_frontend-plugin-api.index.microsoftAuthApiRef.html',
        note: 'Microsoft, with OpenID Connect',
      },
      {
        name: 'oneloginAuthApiRef',
        id: 'core.auth.onelogin',
        docs: 'variables/_backstage_frontend-plugin-api.index.oneloginAuthApiRef.html',
        note: 'OneLogin, with OpenID Connect',
      },
      {
        name: 'bitbucketAuthApiRef',
        id: 'core.auth.bitbucket',
        docs: 'variables/_backstage_frontend-plugin-api.index.bitbucketAuthApiRef.html',
        note: 'Bitbucket',
      },
      {
        name: 'bitbucketServerAuthApiRef',
        id: 'core.auth.bitbucket-server',
        docs: 'variables/_backstage_frontend-plugin-api.index.bitbucketServerAuthApiRef.html',
        note: 'Bitbucket Server',
      },
      {
        name: 'atlassianAuthApiRef',
        id: 'core.auth.atlassian',
        docs: 'variables/_backstage_frontend-plugin-api.index.atlassianAuthApiRef.html',
        note: 'Atlassian',
      },
      {
        name: 'vmwareCloudAuthApiRef',
        id: 'core.auth.vmware-cloud',
        docs: 'variables/_backstage_frontend-plugin-api.index.vmwareCloudAuthApiRef.html',
        note: 'VMware Cloud, with OpenID Connect',
      },
      {
        name: 'openshiftAuthApiRef',
        id: 'core.auth.openshift',
        docs: 'variables/_backstage_frontend-plugin-api.index.openshiftAuthApiRef.html',
        note: 'OpenShift',
      },
    ],
    type: 'OAuthApi',
    typeDocs: 'types/_backstage_frontend-plugin-api.index.OAuthApi.html',
    moreTypes: [
      {
        name: 'OpenIdConnectApi',
        docs: 'types/_backstage_frontend-plugin-api.index.OpenIdConnectApi.html',
      },
      {
        name: 'ProfileInfoApi',
        docs: 'types/_backstage_frontend-plugin-api.index.ProfileInfoApi.html',
      },
      {
        name: 'BackstageIdentityApi',
        docs: 'types/_backstage_frontend-plugin-api.index.BackstageIdentityApi.html',
      },
      {
        name: 'SessionApi',
        docs: 'types/_backstage_frontend-plugin-api.index.SessionApi.html',
      },
    ],
    packageName: '@backstage/frontend-plugin-api',
    source: 'packages/frontend-plugin-api/src/apis/definitions/auth.ts',
    summary: 'Tokens, profiles and sessions of the users at an auth provider',
    docs: {
      title: 'Authentication in Backstage',
      path: 'auth/',
    },
  },
  {
    post: 'scm-auth-api',
    group: 'integrations',
    refs: [
      {
        name: 'scmAuthApiRef',
        id: 'core.scmauth',
        docs: 'variables/_backstage_integration-react.scmAuthApiRef.html',
      },
    ],
    type: 'ScmAuthApi',
    typeDocs: 'interfaces/_backstage_integration-react.ScmAuthApi.html',
    packageName: '@backstage/integration-react',
    source: 'packages/integration-react/src/api/ScmAuthApi.ts',
    summary: 'Gets credentials for the host of a repository URL',
    docs: {
      title: 'Authentication in Backstage',
      path: 'auth/#custom-scmauthapi-implementation',
    },
  },
  {
    post: 'scm-integrations-api',
    group: 'integrations',
    refs: [
      {
        name: 'scmIntegrationsApiRef',
        id: 'integration.scmintegrations',
        docs: 'variables/_backstage_integration-react.scmIntegrationsApiRef.html',
      },
    ],
    type: 'ScmIntegrationRegistry',
    typeDocs: 'interfaces/_backstage_integration.index.ScmIntegrationRegistry.html',
    packageName: '@backstage/integration-react',
    source: 'packages/integration/src/registry.ts',
    summary: 'The source control integrations from the config of the app',
    docs: {
      title: 'Integrations',
      path: 'integrations/',
    },
  },
  {
    post: 'catalog-api',
    group: 'catalog',
    refs: [
      {
        name: 'catalogApiRef',
        id: 'plugin.catalog.service',
        docs: 'variables/_backstage_plugin-catalog-react.index.catalogApiRef.html',
      },
    ],
    type: 'CatalogApi',
    typeDocs: 'interfaces/_backstage_catalog-client.index.CatalogApi.html',
    packageName: '@backstage/plugin-catalog-react',
    source: 'packages/catalog-client/src/types/api.ts',
    summary: 'Reads and changes the entities of the software catalog',
    docs: {
      title: 'Software Catalog API',
      path: 'features/software-catalog/software-catalog-api',
    },
  },
  {
    post: 'entity-presentation-api',
    group: 'catalog',
    refs: [
      {
        name: 'entityPresentationApiRef',
        id: 'plugin.catalog.entity-presentation',
        docs: 'variables/_backstage_plugin-catalog-react.index.entityPresentationApiRef.html',
      },
    ],
    type: 'EntityPresentationApi',
    typeDocs: 'interfaces/_backstage_plugin-catalog-react.index.EntityPresentationApi.html',
    packageName: '@backstage/plugin-catalog-react',
    source: 'plugins/catalog-react/src/apis/EntityPresentationApi/EntityPresentationApi.ts',
    summary: 'The name and the icon that an entity is shown with',
    docs: {
      title: 'Entity Presentation',
      path: 'features/software-catalog/entity-presentation',
    },
  },
  {
    post: 'starred-entities-api',
    group: 'catalog',
    refs: [
      {
        name: 'starredEntitiesApiRef',
        id: 'catalog-react.starred-entities',
        docs: 'variables/_backstage_plugin-catalog-react.index.starredEntitiesApiRef.html',
      },
    ],
    type: 'StarredEntitiesApi',
    typeDocs: 'interfaces/_backstage_plugin-catalog-react.index.StarredEntitiesApi.html',
    packageName: '@backstage/plugin-catalog-react',
    source: 'plugins/catalog-react/src/apis/StarredEntitiesApi/StarredEntitiesApi.ts',
    summary: 'The entities that the user has starred',
  },
  {
    post: 'catalog-graph-api',
    group: 'catalog',
    refs: [
      {
        name: 'catalogGraphApiRef',
        id: 'plugin.catalog-graph.service',
        docs: 'variables/_backstage_plugin-catalog-graph.index.catalogGraphApiRef.html',
      },
    ],
    type: 'CatalogGraphApi',
    typeDocs: 'interfaces/_backstage_plugin-catalog-graph.index.CatalogGraphApi.html',
    packageName: '@backstage/plugin-catalog-graph',
    source: 'plugins/catalog-graph/src/api/CatalogGraphApi.ts',
    summary: 'The relations that the catalog graph knows and shows',
    docs: {
      title: 'Creating the Catalog Graph',
      path: 'features/software-catalog/creating-the-catalog-graph',
    },
  },
  {
    post: 'catalog-import-api',
    group: 'catalog',
    refs: [
      {
        name: 'catalogImportApiRef',
        id: 'plugin.catalog-import.service',
        docs: 'variables/_backstage_plugin-catalog-import.index.catalogImportApiRef.html',
      },
    ],
    type: 'CatalogImportApi',
    typeDocs: 'interfaces/_backstage_plugin-catalog-import.index.CatalogImportApi.html',
    packageName: '@backstage/plugin-catalog-import',
    source: 'plugins/catalog-import/src/api/CatalogImportApi.ts',
    summary: 'Analyzes a URL and prepares the import of its entities',
  },
  {
    post: 'catalog-unprocessed-entities-api',
    group: 'catalog',
    refs: [
      {
        name: 'catalogUnprocessedEntitiesApiRef',
        id: 'plugin.catalog-unprocessed-entities.service',
        docs: 'variables/_backstage_plugin-catalog-unprocessed-entities.index.catalogUnprocessedEntitiesApiRef.html',
      },
    ],
    type: 'CatalogUnprocessedEntitiesApi',
    typeDocs:
      'interfaces/_backstage_plugin-catalog-unprocessed-entities.index.CatalogUnprocessedEntitiesApi.html',
    packageName: '@backstage/plugin-catalog-unprocessed-entities',
    source: 'plugins/catalog-unprocessed-entities-common/src/api/api.ts',
    summary: 'Lists the entities that the catalog could not process',
    docs: {
      title: 'Unprocessed Entities',
      path: 'next/features/software-catalog/unprocessed-entities',
    },
  },
  {
    post: 'api-docs-config-api',
    group: 'plugins',
    refs: [
      {
        name: 'apiDocsConfigRef',
        id: 'plugin.api-docs.config',
        docs: 'variables/_backstage_plugin-api-docs.index.apiDocsConfigRef.html',
      },
    ],
    type: 'ApiDocsConfig',
    typeDocs: 'interfaces/_backstage_plugin-api-docs.index.ApiDocsConfig.html',
    packageName: '@backstage/plugin-api-docs',
    source: 'plugins/api-docs/src/config.ts',
    summary: 'The widgets that render the definitions of API entities',
  },
  {
    post: 'config-schema-api',
    group: 'plugins',
    refs: [
      {
        name: 'configSchemaApiRef',
        id: 'plugin.config-schema',
        docs: 'variables/_backstage_plugin-config-schema.configSchemaApiRef.html',
      },
    ],
    type: 'ConfigSchemaApi',
    typeDocs: 'interfaces/_backstage_plugin-config-schema.ConfigSchemaApi.html',
    packageName: '@backstage/plugin-config-schema',
    source: 'plugins/config-schema/src/api/types.ts',
    summary: 'Provides the schema of the configuration of the app',
  },
  {
    post: 'dev-tools-api',
    group: 'plugins',
    refs: [
      {
        name: 'devToolsApiRef',
        id: 'plugin.devtools.service',
      },
    ],
    type: 'DevToolsApi',
    packageName: '@backstage/plugin-devtools',
    source: 'plugins/devtools/src/api/DevToolsApi.ts',
    summary: 'Information about the running Backstage instance and its config',
  },
  {
    post: 'visits-api',
    group: 'plugins',
    refs: [
      {
        name: 'visitsApiRef',
        id: 'homepage.visits',
        docs: 'variables/_backstage_plugin-home.index.visitsApiRef.html',
      },
    ],
    type: 'VisitsApi',
    typeDocs: 'interfaces/_backstage_plugin-home.index.VisitsApi.html',
    packageName: '@backstage/plugin-home',
    source: 'plugins/home/src/api/VisitsApi.ts',
    summary: 'The pages that the user has visited, for the home page',
    docs: {
      title: 'Backstage homepage - Setup and Customization',
      path: 'getting-started/homepage',
    },
  },
  {
    post: 'kubernetes-api',
    group: 'kubernetes',
    refs: [
      {
        name: 'kubernetesApiRef',
        id: 'plugin.kubernetes.service',
        docs: 'variables/_backstage_plugin-kubernetes-react.index.kubernetesApiRef.html',
      },
    ],
    type: 'KubernetesApi',
    typeDocs: 'interfaces/_backstage_plugin-kubernetes-react.index.KubernetesApi.html',
    packageName: '@backstage/plugin-kubernetes-react',
    source: 'plugins/kubernetes-react/src/api/types.ts',
    summary: 'The clusters and the workloads of an entity',
    docs: {
      title: 'Kubernetes',
      path: 'features/kubernetes/',
    },
  },
  {
    post: 'kubernetes-proxy-api',
    group: 'kubernetes',
    refs: [
      {
        name: 'kubernetesProxyApiRef',
        id: 'plugin.kubernetes.proxy-service',
        docs: 'variables/_backstage_plugin-kubernetes-react.index.kubernetesProxyApiRef.html',
      },
    ],
    type: 'KubernetesProxyApi',
    typeDocs: 'interfaces/_backstage_plugin-kubernetes-react.index.KubernetesProxyApi.html',
    packageName: '@backstage/plugin-kubernetes-react',
    source: 'plugins/kubernetes-react/src/api/types.ts',
    summary: 'Requests to a cluster through the backend: logs, events, pods',
    docs: {
      title: 'Kubernetes Backend Proxy Endpoint',
      path: 'features/kubernetes/proxy',
    },
  },
  {
    post: 'kubernetes-cluster-link-formatter-api',
    group: 'kubernetes',
    refs: [
      {
        name: 'kubernetesClusterLinkFormatterApiRef',
        id: 'plugin.kubernetes.cluster-link-formatter-service',
        docs: 'variables/_backstage_plugin-kubernetes-react.index.kubernetesClusterLinkFormatterApiRef.html',
      },
    ],
    type: 'KubernetesClusterLinkFormatterApi',
    typeDocs:
      'interfaces/_backstage_plugin-kubernetes-react.index.KubernetesClusterLinkFormatterApi.html',
    packageName: '@backstage/plugin-kubernetes-react',
    source: 'plugins/kubernetes-react/src/api/types.ts',
    summary: 'Makes links to the dashboard of a cluster',
    docs: {
      title: 'Configuring Kubernetes integration',
      path: 'features/kubernetes/configuration',
    },
  },
  {
    post: 'kubernetes-auth-providers-api',
    group: 'kubernetes',
    refs: [
      {
        name: 'kubernetesAuthProvidersApiRef',
        id: 'plugin.kubernetes-auth-providers.service',
        docs: 'variables/_backstage_plugin-kubernetes-react.index.kubernetesAuthProvidersApiRef.html',
      },
    ],
    type: 'KubernetesAuthProvidersApi',
    typeDocs: 'interfaces/_backstage_plugin-kubernetes-react.index.KubernetesAuthProvidersApi.html',
    packageName: '@backstage/plugin-kubernetes-react',
    source: 'plugins/kubernetes-react/src/kubernetes-auth-provider/types.ts',
    summary: 'Adds the credentials of the user to requests to a cluster',
    docs: {
      title: 'Kubernetes Authentication',
      path: 'features/kubernetes/authentication',
    },
  },
  {
    post: 'notifications-api',
    group: 'plugins',
    refs: [
      {
        name: 'notificationsApiRef',
        id: 'plugin.notifications.service',
        docs: 'variables/_backstage_plugin-notifications.index.notificationsApiRef.html',
      },
    ],
    type: 'NotificationsApi',
    typeDocs: 'interfaces/_backstage_plugin-notifications.index.NotificationsApi.html',
    packageName: '@backstage/plugin-notifications',
    source: 'plugins/notifications/src/api/NotificationsApi.ts',
    summary: 'Reads and updates the notifications of the user',
    docs: {
      title: 'Notifications: Usage',
      path: 'notifications/usage',
    },
  },
  {
    post: 'signal-api',
    group: 'plugins',
    refs: [
      {
        name: 'signalApiRef',
        id: 'plugin.signal.service',
        docs: 'variables/_backstage_plugin-signals-react.signalApiRef.html',
      },
    ],
    type: 'SignalApi',
    typeDocs: 'interfaces/_backstage_plugin-signals-react.SignalApi.html',
    packageName: '@backstage/plugin-signals-react',
    source: 'plugins/signals-react/src/api/SignalApi.ts',
    summary: 'Subscribes to messages that the backend pushes to the app',
    docs: {
      title: 'Notifications: Getting Started',
      path: 'notifications/',
    },
  },
  {
    post: 'permission-api',
    group: 'plugins',
    refs: [
      {
        name: 'permissionApiRef',
        id: 'plugin.permission.api',
        docs: 'variables/_backstage_plugin-permission-react.permissionApiRef.html',
      },
    ],
    type: 'PermissionApi',
    typeDocs: 'types/_backstage_plugin-permission-react.PermissionApi.html',
    packageName: '@backstage/plugin-permission-react',
    source: 'plugins/permission-react/src/apis/PermissionApi.ts',
    summary: 'Asks if the user is allowed to do something',
    docs: {
      title: 'Frontend Components with Authorization',
      path: 'permissions/plugin-authors/05-frontend-authorization',
    },
  },
  {
    post: 'scaffolder-api',
    group: 'scaffolder',
    refs: [
      {
        name: 'scaffolderApiRef',
        id: 'plugin.scaffolder.service',
        docs: 'variables/_backstage_plugin-scaffolder-react.index.scaffolderApiRef.html',
      },
    ],
    type: 'ScaffolderApi',
    typeDocs: 'types/_backstage_plugin-scaffolder-react.index.ScaffolderApi.html',
    packageName: '@backstage/plugin-scaffolder-react',
    source: 'plugins/scaffolder-common/src/api.ts',
    summary: 'Runs templates and reads their tasks, actions and logs',
    docs: {
      title: 'Backstage Software Templates',
      path: 'features/software-templates/',
    },
  },
  {
    post: 'scaffolder-form-fields-api',
    group: 'scaffolder',
    refs: [
      {
        name: 'formFieldsApiRef',
        id: 'plugin.scaffolder.form-fields-loader',
      },
    ],
    type: 'ScaffolderFormFieldsApi',
    packageName: '@backstage/plugin-scaffolder-react/alpha',
    source: 'plugins/scaffolder-react/src/next/api/types.ts',
    summary: 'Loads the custom fields for the forms of templates',
    docs: {
      title: 'Writing Custom Field Extensions',
      path: 'features/software-templates/writing-custom-field-extensions',
    },
  },
  {
    post: 'scaffolder-form-decorators-api',
    group: 'scaffolder',
    refs: [
      {
        name: 'formDecoratorsApiRef',
        id: 'plugin.scaffolder.form-decorators',
      },
    ],
    type: 'ScaffolderFormDecoratorsApi',
    packageName: '@backstage/plugin-scaffolder/alpha',
    source: 'plugins/scaffolder/src/alpha/api/types.ts',
    summary: 'The decorators that run when a form is submitted',
    docs: {
      title: 'Experimental Features',
      path: 'features/software-templates/experimental',
    },
  },
  {
    post: 'search-api',
    group: 'plugins',
    refs: [
      {
        name: 'searchApiRef',
        id: 'plugin.search.queryservice',
        docs: 'variables/_backstage_plugin-search-react.index.searchApiRef.html',
      },
    ],
    type: 'SearchApi',
    typeDocs: 'interfaces/_backstage_plugin-search-react.index.SearchApi.html',
    packageName: '@backstage/plugin-search-react',
    source: 'plugins/search-react/src/api.ts',
    summary: 'Sends a query to the search and returns the results',
    docs: {
      title: 'Search How-To guides',
      path: 'features/search/how-to-guides',
    },
  },
  {
    post: 'techdocs-api',
    group: 'techdocs',
    refs: [
      {
        name: 'techdocsApiRef',
        id: 'plugin.techdocs.service',
        docs: 'variables/_backstage_plugin-techdocs-react.index.techdocsApiRef.html',
      },
    ],
    type: 'TechDocsApi',
    typeDocs: 'interfaces/_backstage_plugin-techdocs-react.index.TechDocsApi.html',
    packageName: '@backstage/plugin-techdocs-react',
    source: 'plugins/techdocs-react/src/api.ts',
    summary: 'The metadata of the documentation of an entity',
    docs: {
      title: 'TechDocs How-To guides',
      path: 'features/techdocs/how-to-guides',
    },
  },
  {
    post: 'techdocs-storage-api',
    group: 'techdocs',
    refs: [
      {
        name: 'techdocsStorageApiRef',
        id: 'plugin.techdocs.storageservice',
        docs: 'variables/_backstage_plugin-techdocs-react.index.techdocsStorageApiRef.html',
      },
    ],
    type: 'TechDocsStorageApi',
    typeDocs: 'interfaces/_backstage_plugin-techdocs-react.index.TechDocsStorageApi.html',
    packageName: '@backstage/plugin-techdocs-react',
    source: 'plugins/techdocs-react/src/api.ts',
    summary: 'Loads the pages of the documentation, and builds them',
    docs: {
      title: 'TechDocs Architecture',
      path: 'features/techdocs/architecture',
    },
  },
];

/** The entry of the API that a post is about. Throws for a post without one. */
export function utilityApiOf(post: string): UtilityApi {
  const api = utilityApis.find((candidate) => candidate.post === post);
  if (!api) {
    throw new Error(`'${post}' is not a post about a utility API, see src/utility-apis.ts`);
  }
  return api;
}

export function utilityApisOf(group: UtilityApiGroup): UtilityApi[] {
  return utilityApis.filter((api) => api.group === group);
}
