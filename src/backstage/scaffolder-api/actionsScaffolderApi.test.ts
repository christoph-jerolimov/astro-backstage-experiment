import type { IdentityApi } from '@backstage/frontend-plugin-api';
import type { LogEvent, ScaffolderApi } from '@backstage/plugin-scaffolder-common';
import { describe, expect, it } from 'vitest';
import { createActionsScaffolderApi } from './actionsScaffolderApi';
import { template, TEMPLATE_REF } from './template';

const identityApi = {
  getBackstageIdentity: async () => ({
    type: 'user',
    userEntityRef: 'user:default/guest',
    ownershipEntityRefs: ['user:default/guest'],
  }),
} as Partial<IdentityApi> as IdentityApi;

function messages(api: ScaffolderApi, taskId: string): Promise<string[]> {
  return new Promise((resolve) => {
    const received: LogEvent[] = [];
    api.streamLogs({ taskId }).subscribe({ next: (event) => received.push(event) });
    setTimeout(() => resolve(received.map((event) => event.body.message)));
  });
}

describe('createActionsScaffolderApi', () => {
  it('lists the installed actions without their code', async () => {
    const actions = await createActionsScaffolderApi([template], identityApi).listActions();

    expect(actions.map((action) => action.id)).toEqual(['debug:log', 'shop:reserve-name']);
    expect(actions[0]).toEqual({
      id: 'debug:log',
      description: 'Writes a message to the log of the task.',
      schema: { input: { type: 'object', properties: { message: { type: 'string' } } } },
    });
  });

  it('runs the installed actions of a template, and logs the input of the others', async () => {
    const api = createActionsScaffolderApi([template], identityApi);

    const { taskId } = await api.scaffold({
      templateRef: TEMPLATE_REF,
      values: { name: 'shop-orders', owner: 'team-backend' },
    });

    const task = await api.getTask(taskId);
    expect(task.status).toBe('completed');
    expect(task.spec.output).toEqual({
      links: [{ title: 'Repository', url: 'https://github.com/example/shop-orders' }],
    });
    const log = await messages(api, taskId);
    expect(log).toContain('info: Reserved the name shop-orders');
    expect(log).toContain('info: Hello shop-orders of team-backend');
    expect(log).toContain(
      'info: publish:github would run with {"repoUrl":"github.com?owner=example&repo=shop-orders"}',
    );
    expect(log.at(-1)).toBe('Run completed with status: completed');
  });

  it('fails the task when an action throws', async () => {
    const api = createActionsScaffolderApi([template], identityApi);

    const { taskId } = await api.scaffold({
      templateRef: TEMPLATE_REF,
      values: { name: 'shop-api', owner: 'team-backend' },
    });

    expect((await api.getTask(taskId)).status).toBe('failed');
    const log = await messages(api, taskId);
    expect(log).toContain('error: The name shop-api is taken');
    expect(log).not.toContain('Beginning step Say hello');
    expect(await api.listTasks({ filterByOwnership: 'owned' })).toMatchObject({ totalTasks: 1 });
  });
});
