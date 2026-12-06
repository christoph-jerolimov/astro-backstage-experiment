import type { IdentityApi } from '@backstage/frontend-plugin-api';
import type { LogEvent } from '@backstage/plugin-scaffolder-common';
import { describe, expect, it } from 'vitest';
import { MutableCatalog } from '../catalog/MutableCatalog';
import { parseCatalog } from '../portal/parseCatalog';
import { validateEntity } from '../portal/validateEntity';
import { InMemoryScaffolderApi } from '../scaffolder/InMemoryScaffolderApi';
import type { TemplateEntity } from '../scaffolder/templateEntity';
import { skeleton, template } from './templatesWorld';
import { browserActions, Repositories } from './world';

const identityApi = {
  getBackstageIdentity: async () => ({
    type: 'user',
    userEntityRef: 'user:default/guest',
    ownershipEntityRefs: [],
  }),
} as Partial<IdentityApi> as IdentityApi;

const team = parseCatalog(`
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: team-backend
spec:
  type: team
  children: []
`);

function world() {
  const repositories = new Repositories();
  const catalog = new MutableCatalog(team);
  const api = new InMemoryScaffolderApi(
    [template as TemplateEntity],
    identityApi,
    browserActions({ skeleton, repositories, catalog }),
  );
  return { repositories, catalog, api };
}

async function run(api: InMemoryScaffolderApi, values: Record<string, string | boolean>) {
  const { taskId } = await api.scaffold({ templateRef: 'template:default/new-service', values });
  const events = await new Promise<LogEvent[]>((resolve) => {
    const received: LogEvent[] = [];
    api.streamLogs({ taskId }).subscribe({ next: (event) => received.push(event) });
    setTimeout(() => resolve(received));
  });
  return { task: await api.getTask(taskId), messages: events.map((event) => event.body.message) };
}

const values = {
  name: 'orders-export',
  description: 'Exports: orders, as files',
  owner: 'team-backend',
  language: 'go',
  database: false,
};

describe('the template of the post', () => {
  it('is a template that the catalog takes', async () => {
    await expect(validateEntity(template)).resolves.toBeUndefined();
  });

  it('makes a repository with the files of the skeleton, and a component in the catalog', async () => {
    const { repositories, catalog, api } = world();

    const { task, messages } = await run(api, values);

    expect(task.status).toBe('completed');
    const [repository] = repositories.getAll();
    expect(repository.slug).toBe('example/orders-export');
    expect(repository.files.map((file) => file.path)).toEqual(['catalog-info.yaml', 'README.md']);
    expect(repository.files[1].content).toContain('# orders-export');

    const component = await catalog.api.getEntityByRef('component:default/orders-export');
    expect(component?.metadata.description).toBe('Exports: orders, as files');
    expect(component?.relations).toContainEqual({
      type: 'ownedBy',
      targetRef: 'group:default/team-backend',
    });
    expect(messages).toContain(
      'info: Registered component:default/orders-export from catalog-info.yaml of example/orders-export',
    );
    expect(task.spec.output).toEqual({
      links: [
        {
          title: 'Open in the catalog',
          icon: 'catalog',
          entityRef: 'component:default/orders-export',
        },
        { title: 'Repository', url: 'https://github.com/example/orders-export' },
      ],
    });
  });

  it('runs the step with a condition only when the condition is true', async () => {
    const without = await run(world().api, values);
    expect(without.messages).toContain('Skipping step Ask for a database');

    const withDatabase = await run(world().api, { ...values, database: true });
    expect(withDatabase.messages).toContain(
      'info: The team of the databases gets a ticket for orders-export.',
    );
  });

  it('fails at the step that can not do its work, and leaves the later steps out', async () => {
    const { repositories, api } = world();
    await run(api, values);

    const { task, messages } = await run(api, values);

    expect(task.status).toBe('failed');
    expect(messages).toContain('error: The repository example/orders-export already exists');
    expect(messages).not.toContain('Beginning step Register in the catalog');
    expect(messages.at(-1)).toBe('Run completed with status: failed');
    expect(repositories.getAll()).toHaveLength(1);
  });
});
