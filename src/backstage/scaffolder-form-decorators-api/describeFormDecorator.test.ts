import { coreApis } from '@backstage/frontend-plugin-api';
import { createScaffolderFormDecorator } from '@backstage/plugin-scaffolder-react/alpha';
import { DefaultScaffolderFormDecoratorsApi } from '@backstage/plugin-scaffolder/alpha';
import { describe, expect, it } from 'vitest';
import { describeFormDecorator } from './describeFormDecorator';

const requestedBy = createScaffolderFormDecorator({
  id: 'requested-by',
  schema: { input: { parameter: (z) => z.string() } },
  deps: { identityApi: coreApis.identity },
  decorator: async () => {},
});

describe('describeFormDecorator', () => {
  it('reads the ID, the input and the APIs of a decorator', () => {
    expect(describeFormDecorator(requestedBy)).toEqual({
      id: 'requested-by',
      input: ['parameter'],
      apis: ['core.identity'],
    });
  });

  it('describes a decorator without input and APIs', () => {
    const plain = createScaffolderFormDecorator({ id: 'plain', decorator: async () => {} });

    expect(describeFormDecorator(plain)).toEqual({ id: 'plain', input: [], apis: [] });
  });

  it('describes what the default implementation of the API returns', async () => {
    const api = DefaultScaffolderFormDecoratorsApi.create({ decorators: [requestedBy] });

    expect((await api.getFormDecorators()).map(describeFormDecorator)).toEqual([
      { id: 'requested-by', input: ['parameter'], apis: ['core.identity'] },
    ]);
    // Without options the API has no decorators.
    expect(await DefaultScaffolderFormDecoratorsApi.create().getFormDecorators()).toEqual([]);
  });
});
