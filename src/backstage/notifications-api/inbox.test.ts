import { describe, expect, it } from 'vitest';
import { createInbox } from './inbox';
import { inboxFilters } from './inboxFilters';

const titles = async (api: ReturnType<typeof createInbox>, filter: string) => {
  const { notifications, totalCount } = await api.getNotifications(inboxFilters[filter]);
  return { titles: notifications.map((notification) => notification.payload.title), totalCount };
};

describe('the inbox of the app', () => {
  it('starts with four notifications, one read and one saved, at fixed times', async () => {
    const api = createInbox();

    expect(await api.getStatus()).toEqual({ unread: 3, read: 1 });
    const { notifications } = await api.getNotifications();
    expect(notifications.map((notification) => notification.created.toISOString())).toEqual([
      '2026-12-01T09:45:00.000Z',
      '2026-12-01T09:00:00.000Z',
      '2026-11-30T16:20:00.000Z',
      '2026-11-27T08:00:00.000Z',
    ]);
    expect(notifications[3].read?.toISOString()).toBe('2026-12-01T10:01:00.000Z');
    expect(notifications[2].saved?.toISOString()).toBe('2026-12-01T10:02:00.000Z');
    // A broadcast belongs to no user.
    expect(notifications.map((notification) => notification.user)).toEqual([
      'user:default/guest',
      'user:default/guest',
      'user:default/guest',
      null,
    ]);
  });

  it('answers the filters of the page', async () => {
    const api = createInbox();

    expect((await titles(api, 'All')).totalCount).toBe(4);
    expect((await titles(api, 'Unread')).totalCount).toBe(3);
    expect((await titles(api, 'Saved')).titles).toEqual([
      'The certificate of shop-api expires in 3 days',
    ]);
    expect((await titles(api, 'High severity')).titles).toEqual([
      'The pipeline of shop-api failed',
      'The certificate of shop-api expires in 3 days',
    ]);
    expect((await titles(api, 'The topic docs')).titles).toEqual([
      'Shop API has new documentation',
    ]);
    expect((await titles(api, 'Text "shop-api"')).totalCount).toBe(2);
    expect(await titles(api, 'The oldest two')).toEqual({
      titles: ['Welcome to the portal', 'The certificate of shop-api expires in 3 days'],
      totalCount: 4,
    });
  });

  it('updates many notifications with one call', async () => {
    const api = createInbox();

    const updated = await api.updateNotifications({
      ids: ['notification-3', 'notification-4'],
      read: true,
    });

    expect(updated.map((notification) => notification.read?.toISOString())).toEqual([
      '2026-12-01T10:03:00.000Z',
      '2026-12-01T10:03:00.000Z',
    ]);
    expect(await api.getStatus()).toEqual({ unread: 1, read: 3 });
    await api.updateNotifications({ ids: ['notification-3'], read: false });
    expect(await api.getStatus()).toEqual({ unread: 2, read: 2 });
    // Another instance has its own notifications.
    expect(await createInbox().getStatus()).toEqual({ unread: 3, read: 1 });
  });
});
