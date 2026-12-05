import { describe, expect, it, vi } from 'vitest';
import { createAnnouncementApi } from './announcementApi';

describe('createAnnouncementApi', () => {
  it('starts with the initial announcement, or without one', () => {
    expect(createAnnouncementApi('Hello').getAnnouncement()).toBe('Hello');
    expect(createAnnouncementApi().getAnnouncement()).toBeUndefined();
  });

  it('publishes a trimmed announcement and notifies the subscribers', () => {
    const announcementApi = createAnnouncementApi();
    const listener = vi.fn();
    announcementApi.subscribe(listener);

    announcementApi.publish('  Lunch is ready  ');

    expect(announcementApi.getAnnouncement()).toBe('Lunch is ready');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('removes the announcement when it is dismissed or an empty one is published', () => {
    const announcementApi = createAnnouncementApi('Hello');

    announcementApi.dismiss();
    expect(announcementApi.getAnnouncement()).toBeUndefined();

    announcementApi.publish('Hello again');
    announcementApi.publish('   ');
    expect(announcementApi.getAnnouncement()).toBeUndefined();
  });

  it('stops notifying after unsubscribe', () => {
    const announcementApi = createAnnouncementApi();
    const listener = vi.fn();
    const unsubscribe = announcementApi.subscribe(listener);

    unsubscribe();
    announcementApi.publish('Hello');

    expect(listener).not.toHaveBeenCalled();
  });
});
