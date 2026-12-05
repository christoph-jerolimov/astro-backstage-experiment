import { coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  createScaffolderFormDecorator,
  FormDecoratorBlueprint,
} from '@backstage/plugin-scaffolder-react/alpha';

const requestedByDecorator = createScaffolderFormDecorator({
  // Templates refer to the decorator by this ID.
  id: 'requested-by',
  // What a template can pass to the decorator.
  schema: {
    input: {
      parameter: (z) => z.string(),
    },
  },
  deps: { identityApi: coreApis.identity },
  // Called when the user selects "Create", before the values are sent to the backend.
  async decorator({ input, setFormState, setSecrets }, { identityApi }) {
    const { userEntityRef } = await identityApi.getBackstageIdentity();
    setFormState((state) => ({ ...state, [input.parameter]: userEntityRef }));

    // Secrets are sent with the values, and the backend keeps them out of the task.
    const { token } = await identityApi.getCredentials();
    setSecrets((secrets) => ({ ...secrets, USER_TOKEN: token ?? 'the-token-of-a-guest' }));
  },
});

export const requestedByDecoratorModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [
    FormDecoratorBlueprint.make({
      name: 'requested-by',
      params: { decorator: requestedByDecorator },
    }),
  ],
});
