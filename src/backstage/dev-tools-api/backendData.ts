import type {
  ConfigInfo,
  DevToolsInfo,
  ExternalDependency,
} from '@backstage/plugin-devtools-common';
import type { TaskApiTasksResponse } from '@backstage/plugin-devtools-common/alpha';

/** What the DevTools backend reads from the machine, the `backstage.json` and the lockfile. */
export const info: DevToolsInfo = {
  operatingSystem: 'portal-7d9f: Linux 6.8.0 - linux/x64',
  resourceUtilization: 'Memory: 1310/4096MB - Load: 0.42/0.31/0.27',
  nodeJsVersion: 'v22.14.0',
  backstageVersion: '1.52.0',
  dependencies: [
    { name: '@backstage/backend-defaults', versions: '0.19.0' },
    { name: '@backstage/catalog-model', versions: '1.10.3' },
    { name: '@backstage/plugin-catalog-backend', versions: '4.0.0' },
    { name: '@backstage/plugin-devtools-backend', versions: '0.6.4' },
    { name: '@backstage/types', versions: '1.2.1, 1.2.2' },
  ],
};

/** The config of the backend. The backend replaces the values of secret keys. */
export const config: ConfigInfo = {
  config: {
    app: { title: 'Portal', baseUrl: 'https://portal.example.com' },
    backend: {
      baseUrl: 'https://portal.example.com',
      database: { client: 'pg', connection: { host: 'db.internal', password: '<secret>' } },
    },
    devTools: { scheduledTasks: { plugins: ['catalog'] } },
  },
};

/** The answers of the endpoints under `devTools.externalDependencies` in the config. */
export const externalDependencies: ExternalDependency[] = [
  {
    name: 'Source code',
    type: 'fetch',
    target: 'https://git.example.com/health',
    status: 'Healthy',
  },
  {
    name: 'Old LDAP server',
    type: 'ping',
    target: 'ldap.internal',
    status: 'Unhealthy',
    error: 'ldap.internal - Unknown',
  },
];

/** The scheduled tasks of the backend plugins, by the ID of the plugin. */
export const scheduledTasks: { [pluginId: string]: TaskApiTasksResponse[] } = {
  catalog: [
    {
      taskId: 'refresh-locations',
      pluginId: 'catalog',
      scope: 'global',
      settings: { version: 2, cadence: 'PT5M', timeoutAfterDuration: 'PT1M' },
      taskState: {
        status: 'idle',
        startsAt: '2026-12-01T10:05:00.000Z',
        lastRunEndedAt: '2026-12-01T10:00:20.000Z',
      },
      workerState: { status: 'idle' },
    },
    {
      taskId: 'import-users',
      pluginId: 'catalog',
      scope: 'global',
      settings: { version: 2, cadence: 'PT1H', timeoutAfterDuration: 'PT10M' },
      taskState: {
        status: 'idle',
        startsAt: '2026-12-01T11:00:00.000Z',
        lastRunEndedAt: '2026-12-01T10:00:45.000Z',
        lastRunError: 'The LDAP server did not answer',
      },
      workerState: { status: 'idle' },
    },
  ],
};
