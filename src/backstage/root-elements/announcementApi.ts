import { createApiRef } from '@backstage/frontend-plugin-api';

export interface AnnouncementApi {
  /** The announcement that is shown at the moment, if there is one. */
  getAnnouncement(): string | undefined;
  publish(text: string): void;
  dismiss(): void;
  subscribe(listener: () => void): () => void;
}

export const announcementApiRef = createApiRef<AnnouncementApi>().with({
  id: 'announcement',
  pluginId: 'announcements',
});

export function createAnnouncementApi(initial?: string): AnnouncementApi {
  let announcement = initial;
  const listeners = new Set<() => void>();

  const update = (next: string | undefined) => {
    announcement = next;
    for (const listener of [...listeners]) {
      listener();
    }
  };

  return {
    getAnnouncement: () => announcement,
    publish(text) {
      update(text.trim() || undefined);
    },
    dismiss() {
      update(undefined);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
