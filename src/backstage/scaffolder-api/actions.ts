import type { Action } from '@backstage/plugin-scaffolder-common';
import type { BrowserAction } from '../scaffolder/InMemoryScaffolderApi';

/** The names of the services that exist. A template can't make one of them again. */
const takenNames = ['shop-api', 'shop-frontend', 'invoice-worker'];

/**
 * The actions that are installed in this app: what `listActions` returns for each, and what
 * it does. In Backstage, actions are a part of the scaffolder backend and its modules.
 */
export const installedActions: (Action & { run: BrowserAction })[] = [
  {
    id: 'debug:log',
    description: 'Writes a message to the log of the task.',
    schema: {
      input: { type: 'object', properties: { message: { type: 'string' } } },
    },
    run: ({ input, log }) => log(String(input.message)),
  },
  {
    id: 'shop:reserve-name',
    description: 'Fails when a service with the name exists.',
    schema: {
      input: { type: 'object', required: ['name'], properties: { name: { type: 'string' } } },
      output: { type: 'object', properties: { name: { type: 'string' } } },
    },
    run: ({ input, log }) => {
      const name = String(input.name);
      if (takenNames.includes(name)) throw new Error(`The name ${name} is taken`);
      log(`Reserved the name ${name}`);
      return { name };
    },
  },
];
