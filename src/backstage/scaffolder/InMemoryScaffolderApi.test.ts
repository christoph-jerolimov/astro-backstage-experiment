import type { IdentityApi } from '@backstage/frontend-plugin-api';
import type { LogEvent } from '@backstage/plugin-scaffolder-common';
import { describe, expect, it } from 'vitest';
import { InMemoryScaffolderApi } from './InMemoryScaffolderApi';
import type { TemplateEntity } from './templateEntity';

const template: TemplateEntity = {
  apiVersion: 'scaffolder.backstage.io/v1beta3',
  kind: 'Template',
  metadata: { namespace: 'default', name: 'new-service', title: 'New service' },
  spec: {
    type: 'service',
    parameters: [
      { title: 'About', properties: { name: { type: 'string' } } },
      { properties: { owner: { type: 'string' } } },
    ],
    formDecorators: [{ id: 'requested-by' }],
    steps: [
      {
        id: 'repository',
        name: 'Create the repository',
        action: 'publish:github',
        input: { repo: '${{ parameters.name }}', token: '${{ secrets.TOKEN }}' },
      },
      { action: 'catalog:register' },
    ],
    output: { links: [{ title: 'Repository', url: 'https://example.com/${{ parameters.name }}' }] },
  },
};

const identityApi = {
  getBackstageIdentity: async () => ({
    type: 'user',
    userEntityRef: 'user:default/mia',
    ownershipEntityRefs: ['user:default/mia'],
  }),
} as Partial<IdentityApi> as IdentityApi;

const TEMPLATE_REF = 'template:default/new-service';

function createApi() {
  return new InMemoryScaffolderApi([template], identityApi);
}

function events(api: InMemoryScaffolderApi, taskId: string, after?: number): Promise<LogEvent[]> {
  return new Promise((resolve) => {
    const received: LogEvent[] = [];
    api.streamLogs({ taskId, after }).subscribe({ next: (event) => received.push(event) });
    setTimeout(() => resolve(received));
  });
}

describe('InMemoryScaffolderApi', () => {
  it('makes a step of the form from every entry of the parameters', async () => {
    const schema = await createApi().getTemplateParameterSchema(TEMPLATE_REF);

    expect(schema.title).toBe('New service');
    expect(schema.steps.map((step) => step.title)).toEqual([
      'About',
      'Please enter the following information',
    ]);
    expect(schema.formDecorators).toEqual([{ id: 'requested-by' }]);
  });

  it('rejects templates that it does not know', async () => {
    await expect(createApi().getTemplateParameterSchema('template:default/other')).rejects.toThrow(
      'There is no template template:default/other',
    );
  });

  it('completes a task right away, with the output of the template', async () => {
    const api = createApi();
    const { taskId } = await api.scaffold({
      templateRef: TEMPLATE_REF,
      values: { name: 'orders' },
    });
    const task = await api.getTask(taskId);

    expect(taskId).toBe('task-1');
    expect(task.status).toBe('completed');
    expect(task.spec.templateInfo?.entityRef).toBe(TEMPLATE_REF);
    expect(task.spec.user?.ref).toBe('user:default/mia');
    expect(task.spec.steps.map((step) => [step.id, step.name])).toEqual([
      ['repository', 'Create the repository'],
      ['step-2', 'catalog:register'],
    ]);
    expect(task.spec.output).toEqual({
      links: [{ title: 'Repository', url: 'https://example.com/orders' }],
    });
    expect((await api.listTasks()).tasks).toEqual([task]);
  });

  it('logs the input of every step, without the secrets', async () => {
    const api = createApi();
    const { taskId } = await api.scaffold({
      templateRef: TEMPLATE_REF,
      values: { name: 'orders' },
      secrets: { TOKEN: 'do-not-log-me' },
    });
    const all = await events(api, taskId);

    expect(all.map((event) => event.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(all.map((event) => [event.body.stepId, event.body.status])).toEqual([
      ['repository', 'processing'],
      ['repository', undefined],
      ['repository', 'completed'],
      ['step-2', 'processing'],
      ['step-2', undefined],
      ['step-2', 'completed'],
      [undefined, 'completed'],
    ]);
    expect(all[1].body.message).toBe(
      'info: publish:github would run with {"repo":"orders","token":"***"}',
    );
    expect(JSON.stringify(all)).not.toContain('do-not-log-me');
    expect(all[6].type).toBe('completion');
    expect(all[6].body).toMatchObject({
      output: { links: [{ title: 'Repository', url: 'https://example.com/orders' }] },
    });
  });

  it('streams only the events after the last one that a subscriber has seen', async () => {
    const api = createApi();
    const { taskId } = await api.scaffold({ templateRef: TEMPLATE_REF, values: {} });

    expect((await events(api, taskId, 5)).map((event) => event.id)).toEqual([6, 7]);
  });

  it('stops when a subscriber unsubscribes', async () => {
    const api = createApi();
    const { taskId } = await api.scaffold({ templateRef: TEMPLATE_REF, values: {} });
    const received: LogEvent[] = [];
    const subscription = api.streamLogs({ taskId }).subscribe((event) => received.push(event));
    subscription.unsubscribe();
    await new Promise((resolve) => setTimeout(resolve));

    expect(subscription.closed).toBe(true);
    expect(received).toEqual([]);
  });
});
