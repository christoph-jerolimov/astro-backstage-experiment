import { describe, expect, it, vi } from 'vitest';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { BrowserSignals } from './BrowserSignals';
import { NotificationsBackend } from './NotificationsBackend';

const entities = addRelations(
  parseCatalog(`
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: engineering
spec:
  type: department
  children: [team-backend]
---
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: team-backend
spec:
  type: team
  parent: engineering
  children: []
---
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: team-web
spec:
  type: team
  children: []
---
apiVersion: backstage.io/v1alpha1
kind: User
metadata:
  name: guest
spec:
  memberOf: [team-backend]
---
apiVersion: backstage.io/v1alpha1
kind: User
metadata:
  name: grace
spec:
  memberOf: [team-backend]
---
apiVersion: backstage.io/v1alpha1
kind: User
metadata:
  name: ada
spec:
  memberOf: [team-web]
---
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: shop-api
spec:
  type: service
  lifecycle: production
  owner: team-backend
`),
);

function backend() {
  const signals = new BrowserSignals();
  const onSignal = vi.fn();
  signals.subscribe('notifications', onSignal);
  let time = Date.parse('2026-12-01T10:00:00Z');
  const notifications = new NotificationsBackend({
    entities,
    viewer: 'user:default/guest',
    signals,
    // Every call is a minute later.
    now: () => new Date((time += 60_000)),
  });
  return { notifications, onSignal };
}

const toShopApi = { type: 'entity', entityRef: 'component:default/shop-api' } as const;

describe('NotificationsBackend', () => {
  it('finds the users behind a user, a group, a group of groups and a component', () => {
    const { notifications } = backend();
    const team = ['user:default/guest', 'user:default/grace'];

    expect(notifications.resolve('user:default/ada')).toEqual(['user:default/ada']);
    expect(notifications.resolve('group:default/team-backend')).toEqual(team);
    expect(notifications.resolve('group:default/engineering')).toEqual(team);
    expect(notifications.resolve('component:default/shop-api')).toEqual(team);
    expect(notifications.resolve('component:default/unknown')).toEqual([]);
  });

  it('stores a notification for the viewer and sends a signal', async () => {
    const { notifications, onSignal } = backend();

    const sent = notifications.send(
      { recipients: toShopApi, payload: { title: 'The pipeline failed', severity: 'high' } },
      'plugin:pipelines',
    );

    expect(sent).toEqual({
      users: ['user:default/guest', 'user:default/grace'],
      forViewer: true,
      signalled: 1,
      replaced: false,
    });
    expect(onSignal).toHaveBeenCalledWith({
      action: 'new_notification',
      notification_id: 'notification-1',
    });
    const { notifications: list, totalCount } = await notifications.api.getNotifications();
    expect(totalCount).toBe(1);
    expect(list[0]).toMatchObject({
      id: 'notification-1',
      user: 'user:default/guest',
      origin: 'plugin:pipelines',
      payload: { title: 'The pipeline failed', severity: 'high' },
    });
    expect(await notifications.api.getStatus()).toEqual({ unread: 1, read: 0 });
  });

  it('has nothing for the viewer when the notification is for other people', async () => {
    const { notifications, onSignal } = backend();

    const sent = notifications.send(
      {
        recipients: { type: 'entity', entityRef: 'group:default/team-web' },
        payload: { title: 'Design review' },
      },
      'plugin:calendar',
    );

    expect(sent).toEqual({
      users: ['user:default/ada'],
      forViewer: false,
      signalled: 0,
      replaced: false,
    });
    expect(onSignal).not.toHaveBeenCalled();
    expect((await notifications.api.getNotifications()).totalCount).toBe(0);
  });

  it('gives a broadcast to everyone, with no user and the severity normal', async () => {
    const { notifications } = backend();

    const sent = notifications.send(
      { recipients: { type: 'broadcast' }, payload: { title: 'Maintenance on Friday' } },
      'plugin:portal',
    );

    expect(sent).toEqual({ users: [], forViewer: true, signalled: 1, replaced: false });
    const [notification] = (await notifications.api.getNotifications()).notifications;
    expect(notification.user).toBeNull();
    expect(notification.payload.severity).toBe('normal');
  });

  it('replaces a notification with the same scope and origin, and it is unread again', async () => {
    const { notifications } = backend();
    const payload = { title: 'The pipeline failed', scope: 'pipeline:shop-api' };
    notifications.send({ recipients: toShopApi, payload }, 'plugin:pipelines');
    await notifications.api.updateNotifications({ ids: ['notification-1'], read: true });

    const again = notifications.send(
      { recipients: toShopApi, payload: { ...payload, title: 'The pipeline failed again' } },
      'plugin:pipelines',
    );
    expect(again.replaced).toBe(true);
    // The same scope from another origin is another notification.
    notifications.send({ recipients: toShopApi, payload }, 'plugin:other');

    const { notifications: list } = await notifications.api.getNotifications({ sortOrder: 'asc' });
    expect(list.map((notification) => notification.payload.title)).toEqual([
      'The pipeline failed again',
      'The pipeline failed',
    ]);
    expect(list[0].read).toBeUndefined();
    expect(list[0].updated).toBeInstanceOf(Date);
  });

  it('filters by read, saved, severity, topic and text, and has pages', async () => {
    const { notifications } = backend();
    const send = (title: string, payload: object = {}) =>
      notifications.send(
        { recipients: { type: 'broadcast' }, payload: { title, ...payload } },
        'plugin:test',
      );
    send('Low', { severity: 'low', topic: 'news' });
    send('Normal', { topic: 'news' });
    send('High', { severity: 'high', topic: 'pipelines', description: 'The build is red' });
    send('Critical', { severity: 'critical' });
    await notifications.api.updateNotifications({ ids: ['notification-1'], read: true });
    await notifications.api.updateNotifications({ ids: ['notification-2'], saved: true });

    const titles = async (options: Parameters<typeof notifications.api.getNotifications>[0]) =>
      (await notifications.api.getNotifications(options)).notifications.map(
        (notification) => notification.payload.title,
      );

    // The newest is first.
    expect(await titles({})).toEqual(['Critical', 'High', 'Normal', 'Low']);
    expect(await titles({ read: false })).toEqual(['Critical', 'High', 'Normal']);
    expect(await titles({ read: true })).toEqual(['Low']);
    expect(await titles({ saved: true })).toEqual(['Normal']);
    expect(await titles({ minimumSeverity: 'high' })).toEqual(['Critical', 'High']);
    expect(await titles({ minimumSeverity: 'low' })).toHaveLength(4);
    expect(await titles({ topic: 'news' })).toEqual(['Normal', 'Low']);
    expect(await titles({ search: 'RED' })).toEqual(['High']);
    expect(await titles({ offset: 1, limit: 2 })).toEqual(['High', 'Normal']);
    expect(await titles({ sort: 'topic', sortOrder: 'asc' })).toEqual([
      'Critical',
      'Low',
      'Normal',
      'High',
    ]);
    expect((await notifications.api.getNotifications({ limit: 1 })).totalCount).toBe(4);
    expect(await notifications.api.getTopics()).toEqual({ topics: ['news', 'pipelines'] });
    expect(await notifications.api.getStatus()).toEqual({ unread: 3, read: 1 });
  });

  it('tells the other pages of the user when a notification is read', async () => {
    const { notifications, onSignal } = backend();
    notifications.send({ recipients: { type: 'broadcast' }, payload: { title: 'News' } }, 'x');
    onSignal.mockClear();

    const [updated] = await notifications.api.updateNotifications({
      ids: ['notification-1'],
      read: true,
    });
    await notifications.api.updateNotifications({ ids: ['notification-1'], saved: true });

    expect(updated.read).toBeInstanceOf(Date);
    expect(onSignal.mock.calls).toEqual([
      [{ action: 'notification_read', notification_ids: ['notification-1'] }],
    ]);
    expect(notifications.unread()).toBe(0);
  });
});
