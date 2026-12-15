import type { IdentityApi } from '@backstage/frontend-plugin-api';
import type { LogEvent } from '@backstage/plugin-scaffolder-common';
import { describe, expect, it } from 'vitest';
import { validateEntity } from '../portal/validateEntity';
import { InMemoryScaffolderApi } from '../scaffolder/InMemoryScaffolderApi';
import { notificationAction } from './notificationAction';
import { createWorld, template } from './world';

const identityApi = {
  getBackstageIdentity: async () => ({
    type: 'user',
    userEntityRef: 'user:default/guest',
    ownershipEntityRefs: [],
  }),
} as Partial<IdentityApi> as IdentityApi;

function start() {
  const world = createWorld();
  return { ...world, api: new InMemoryScaffolderApi([template], identityApi, world.actions) };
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

describe('the template of the post', () => {
  it('is a template that the catalog takes', async () => {
    await expect(validateEntity(template)).resolves.toBeUndefined();
  });

  it('tells the team of the viewer, with a link to the new component', async () => {
    const { api, backend, deliveries } = start();
    const { task, messages } = await run(api, {
      name: 'orders-export',
      owner: 'team-backend',
      announce: false,
    });

    expect(task.status).toBe('completed');
    expect(messages).toContain('info: Sending notification to entity');
    expect(messages).toContain('Skipping step Tell everyone');
    expect(deliveries.getAll()).toEqual([
      {
        call: {
          recipients: { type: 'entity', entityRef: ['group:default/team-backend'] },
          payload: {
            title: 'The service orders-export is ready',
            description: 'It has a repository and an entry in the catalog.',
            link: '/catalog/default/component/orders-export',
            topic: 'new-services',
          },
        },
        sent: expect.objectContaining({
          users: ['user:default/grace', 'user:default/linus', 'user:default/guest'],
          forViewer: true,
        }),
      },
    ]);

    const { notifications } = await backend.api.getNotifications();
    expect(notifications).toMatchObject([
      {
        origin: 'plugin:scaffolder',
        user: 'user:default/guest',
        payload: { title: 'The service orders-export is ready', severity: 'normal' },
      },
    ]);
  });

  it('keeps the notification of another team away, and a broadcast is for everyone', async () => {
    const { api, backend, deliveries } = start();
    const { task } = await run(api, { name: 'shop-banner', owner: 'team-web', announce: true });

    expect(task.status).toBe('completed');
    expect(deliveries.getAll().map(({ call, sent }) => [call.recipients.type, sent])).toEqual([
      ['entity', expect.objectContaining({ users: ['user:default/ada'], forViewer: false })],
      ['broadcast', expect.objectContaining({ users: [], forViewer: true })],
    ]);
    const { notifications } = await backend.api.getNotifications();
    expect(notifications).toMatchObject([
      {
        user: null,
        payload: {
          title: 'There is a new service, shop-banner',
          description: 'It belongs to team-web.',
          severity: 'low',
        },
      },
    ]);
  });

  it('goes on after an optional step that fails, and stops at one that is not', async () => {
    const { api, backend, deliveries, state } = start();
    state.up = false;

    const optional = await run(api, { name: 'first', owner: 'team-backend', announce: false });
    expect(optional.task.status).toBe('completed');
    expect(optional.messages).toContain(
      'error: Failed to send notification: Error: Failed to send notifications: Error: Request failed with status 503',
    );
    expect(optional.messages).toContain('Finished step Tell the owners');

    const required = await run(api, { name: 'second', owner: 'team-backend', announce: true });
    expect(required.task.status).toBe('failed');
    expect(required.messages).not.toContain('Finished step Tell everyone');

    expect(deliveries.getAll()).toEqual([]);
    expect((await backend.api.getNotifications()).totalCount).toBe(0);
  });
});

describe('the action notification:send', () => {
  const context = (input: Record<string, unknown>) => {
    const lines: string[] = [];
    return {
      lines,
      context: {
        input: input as never,
        workspace: new Map<string, string>(),
        log: (message: string, level = 'info') => lines.push(`${level}: ${message}`),
      },
    };
  };

  it('wants entity references for the recipients entity, unless it is optional', async () => {
    const calls: unknown[] = [];
    const action = notificationAction((call) => {
      calls.push(call);
      return { users: [], forViewer: false, signalled: 0, replaced: false };
    });

    expect(() => action(context({ recipients: 'entity', title: 'Hello' }).context)).toThrow(
      'Entity references must be provided',
    );
    expect(
      action(context({ recipients: 'entity', title: 'Hello', optional: true }).context),
    ).toBeUndefined();
    expect(() => action(context({ recipients: 'team', title: 'Hello' }).context)).toThrow(
      'The recipients must be broadcast or entity',
    );
    expect(calls).toEqual([]);

    // Every field of the input that a notification has.
    action(
      context({
        recipients: 'entity',
        entityRefs: ['user:default/ada', 'component:default/shop-api'],
        title: 'Hello',
        info: 'More text',
        link: '/catalog',
        severity: 'high',
        topic: 'greetings',
        scope: 'hello',
      }).context,
    );
    expect(calls).toEqual([
      {
        recipients: {
          type: 'entity',
          entityRef: ['user:default/ada', 'component:default/shop-api'],
        },
        payload: {
          title: 'Hello',
          description: 'More text',
          link: '/catalog',
          severity: 'high',
          topic: 'greetings',
          scope: 'hello',
        },
      },
    ]);
  });
});
