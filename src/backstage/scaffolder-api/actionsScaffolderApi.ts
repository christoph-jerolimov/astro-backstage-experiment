import type { IdentityApi } from '@backstage/frontend-plugin-api';
import type { ScaffolderApi } from '@backstage/plugin-scaffolder-common';
import { InMemoryScaffolderApi } from '../scaffolder/InMemoryScaffolderApi';
import type { TemplateEntity } from '../scaffolder/templateEntity';
import { installedActions } from './actions';

/**
 * The scaffolder API of the other posts runs templates in the browser, and has an empty
 * list of actions. This one runs the actions of this app, and lists them.
 */
export function createActionsScaffolderApi(
  templates: TemplateEntity[],
  identityApi: IdentityApi,
): ScaffolderApi {
  const scaffolderApi: ScaffolderApi = new InMemoryScaffolderApi(
    templates,
    identityApi,
    Object.fromEntries(installedActions.map(({ id, run }) => [id, run])),
  );
  // What the backend returns for an action: its ID, a description and its schemas.
  scaffolderApi.listActions = async () => installedActions.map(({ run, ...action }) => action);
  return scaffolderApi;
}
