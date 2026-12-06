import { parseEntityRef, stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import type {
  GetNotificationsOptions,
  NotificationsApi,
  UpdateNotificationsOptions,
} from '@backstage/plugin-notifications';
import {
  notificationSeverities,
  type Notification,
  type NotificationPayload,
  type NotificationSettings,
} from '@backstage/plugin-notifications-common';
import type { BrowserSignals } from './BrowserSignals';

/** Who gets a notification: everyone, or the people behind entities of the catalog. */
export type Recipients = { type: 'broadcast' } | { type: 'entity'; entityRef: string | string[] };

export interface SendOptions {
  recipients: Recipients;
  payload: NotificationPayload;
}

export interface Sent {
  /** The users that got the notification. For a broadcast, the list is empty. */
  users: string[];
  /** Whether the viewer of the app is one of them, or the notification is for everyone. */
  forViewer: boolean;
  /** How many open pages a signal told about it. */
  signalled: number;
  /** Whether it took the place of an earlier notification with the same scope. */
  replaced: boolean;
}

interface Options {
  /** The entities of the catalog, with relations. Groups and owners come from here. */
  entities: Entity[];
  /** The user of the app, as an entity reference. */
  viewer: string;
  signals: BrowserSignals;
  now?: () => Date;
}

/**
 * Stands in for the notifications backend, for one viewer. Backend plugins call `send`, as
 * they call the notification service. The app of the viewer reads with `api`.
 */
export class NotificationsBackend {
  #notifications: Notification[] = [];
  #settings: NotificationSettings = { channels: [] };
  #nextId = 1;
  readonly #entities: Map<string, Entity>;
  readonly #viewer: string;
  readonly #signals: BrowserSignals;
  readonly #now: () => Date;

  constructor(options: Options) {
    this.#entities = new Map(
      options.entities.map((entity) => [stringifyEntityRef(entity), entity]),
    );
    this.#viewer = options.viewer;
    this.#signals = options.signals;
    this.#now = options.now ?? (() => new Date());
  }

  /**
   * The users behind an entity: a user is themself, a group is its members and the members of
   * its children, and everything else is its owner.
   */
  resolve(entityRef: string, seen = new Set<string>()): string[] {
    const ref = stringifyEntityRef(parseEntityRef(entityRef));
    if (seen.has(ref)) return [];
    seen.add(ref);
    const entity = this.#entities.get(ref);
    if (!entity) return [];
    if (entity.kind === 'User') return [ref];
    const follow = entity.kind === 'Group' ? ['hasMember', 'parentOf'] : ['ownedBy'];
    return (entity.relations ?? [])
      .filter((relation) => follow.includes(relation.type))
      .flatMap((relation) => this.resolve(relation.targetRef, seen));
  }

  /** What the notification service does: finds the users, stores, and sends a signal. */
  send({ recipients, payload }: SendOptions, origin: string, created = this.#now()): Sent {
    const broadcast = recipients.type === 'broadcast';
    const users = broadcast
      ? []
      : [...new Set([recipients.entityRef].flat().flatMap((ref) => this.resolve(ref)))];
    const forViewer = broadcast || users.includes(this.#viewer);
    if (!forViewer) {
      return { users, forViewer, signalled: 0, replaced: false };
    }

    // A notification with the scope of an earlier one, from the same origin, replaces it.
    const earlier = this.#notifications.find(
      (notification) =>
        payload.scope !== undefined &&
        notification.payload.scope === payload.scope &&
        notification.origin === origin,
    );
    let id: string;
    if (earlier) {
      id = earlier.id;
      Object.assign(earlier, { payload, updated: created, read: undefined });
    } else {
      id = `notification-${this.#nextId++}`;
      this.#notifications.push({
        id,
        user: broadcast ? null : this.#viewer,
        created,
        origin,
        payload: { severity: 'normal', ...payload },
      });
    }
    const signalled = this.#signals.publish('notifications', {
      action: 'new_notification',
      notification_id: id,
    });
    return { users, forViewer, signalled, replaced: Boolean(earlier) };
  }

  /** How many notifications the viewer has not read. */
  unread(): number {
    return this.#notifications.filter((notification) => !notification.read).length;
  }

  #filtered(options: GetNotificationsOptions = {}): Notification[] {
    const { search, read, saved, createdAfter, minimumSeverity, topic } = options;
    const text = search?.toLowerCase();
    // The list of severities starts with the most severe one.
    const severe = (severity = 'normal') =>
      notificationSeverities.indexOf(severity as (typeof notificationSeverities)[number]);
    return this.#notifications.filter(
      (notification) =>
        (read === undefined || Boolean(notification.read) === read) &&
        (saved === undefined || Boolean(notification.saved) === saved) &&
        (!createdAfter || notification.created >= createdAfter) &&
        (!minimumSeverity || severe(notification.payload.severity) <= severe(minimumSeverity)) &&
        (!topic || notification.payload.topic === topic) &&
        (!text ||
          `${notification.payload.title} ${notification.payload.description ?? ''}`
            .toLowerCase()
            .includes(text)),
    );
  }

  /** The API of the notifications plugin in the app of the viewer. */
  readonly api: NotificationsApi = {
    getNotifications: async (options = {}) => {
      const { sort = 'created', sortOrder = 'desc', offset = 0, limit } = options;
      const key = (notification: Notification) =>
        sort === 'created'
          ? (notification.updated ?? notification.created).getTime()
          : sort === 'topic'
            ? (notification.payload.topic ?? '')
            : notification.origin;
      const direction = sortOrder === 'asc' ? 1 : -1;
      const all = this.#filtered(options).sort((a, b) => {
        const [first, second] = [key(a), key(b)];
        return (first < second ? -1 : first > second ? 1 : 0) * direction;
      });
      return {
        // Copies: the app must not change what the backend has.
        notifications: all
          .slice(offset, limit === undefined ? undefined : offset + limit)
          .map((notification) => ({ ...notification })),
        totalCount: all.length,
      };
    },

    getNotification: async (id) => {
      const notification = this.#notifications.find((candidate) => candidate.id === id);
      if (!notification) throw new Error(`There is no notification ${id}`);
      return { ...notification };
    },

    getStatus: async () => {
      const unread = this.unread();
      return { unread, read: this.#notifications.length - unread };
    },

    updateNotifications: async ({ ids, read, saved }: UpdateNotificationsOptions) => {
      const updated = this.#notifications.filter((notification) => ids.includes(notification.id));
      const now = this.#now();
      for (const notification of updated) {
        if (read !== undefined) notification.read = read ? now : undefined;
        if (saved !== undefined) notification.saved = saved ? now : undefined;
      }
      if (read !== undefined) {
        // The other open pages of the user learn about it with a signal.
        this.#signals.publish('notifications', {
          action: read ? 'notification_read' : 'notification_unread',
          notification_ids: ids,
        });
      }
      return updated.map((notification) => ({ ...notification }));
    },

    getTopics: async (options) => ({
      topics: [
        ...new Set(
          this.#filtered(options).flatMap((notification) => notification.payload.topic ?? []),
        ),
      ].sort(),
    }),

    getNotificationSettings: async () => this.#settings,

    updateNotificationSettings: async (settings) => {
      this.#settings = settings;
      return settings;
    },
  };
}
