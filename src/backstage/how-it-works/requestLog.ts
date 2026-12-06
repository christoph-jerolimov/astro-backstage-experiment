/** A request that a plugin of the app would send to its backend. */
export interface BackendRequest {
  /** The ID of the plugin, which is also the name of its backend: `/api/catalog`. */
  plugin: string;
  method: 'GET' | 'POST';
  /** The path below the backend of the plugin. */
  path: string;
}

/** How a method of an API client becomes a request: the HTTP method and the path. */
export type Routes<TApi> = {
  [TName in keyof TApi]?: TApi[TName] extends (...args: infer TArgs) => unknown
    ? (...args: TArgs) => `${'GET' | 'POST'} ${string}`
    : never;
};

/** How long an app must send no request until the listeners hear about the last ones. */
export const QUIET_MS = 150;

/** Collects the requests of an app, for a list next to the app. */
export class RequestLog {
  private entries: readonly BackendRequest[] = [];
  private readonly listeners = new Set<() => void>();

  /** The requests so far, oldest first. The array is a new one after every change. */
  readonly getEntries = () => this.entries;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  record(request: BackendRequest) {
    this.entries = [...this.entries, request];
    this.changed();
  }

  clear() {
    this.entries = [];
    this.changed();
  }

  private timer?: ReturnType<typeof setTimeout>;

  /**
   * Tells the listeners once the requests have stopped for a moment. Pages of plugins call
   * their client while React renders them. An update of a list at that time makes React
   * start the page again, with the same calls, and that would never end.
   */
  private changed() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.listeners.forEach((listener) => listener()), QUIET_MS);
  }

  /**
   * Wraps the client of a plugin. The client works as before, and every call of a method
   * that has a route is recorded as the request that a real client sends.
   */
  logged<TApi extends object>(plugin: string, api: TApi, routes: Routes<TApi>): TApi {
    // A client gives out the same function every time, the wrapped client does too.
    const wrapped = new Map<string | symbol, unknown>();
    return new Proxy(api, {
      get: (target, name, receiver) => {
        const value = Reflect.get(target, name, receiver);
        const route = (
          routes as Record<string | symbol, ((...args: unknown[]) => string) | undefined>
        )[name];
        if (typeof value !== 'function' || !route) {
          return value;
        }
        if (!wrapped.has(name)) {
          wrapped.set(name, (...args: unknown[]) => {
            const [method, path] = route(...args).split(' ');
            this.record({ plugin, method: method as BackendRequest['method'], path });
            return value.apply(target, args);
          });
        }
        return wrapped.get(name);
      },
    });
  }
}

export interface RequestGroup extends BackendRequest {
  /** How often the request was sent in a row. */
  count: number;
}

/** Makes one entry out of equal requests that follow each other. */
export function groupRequests(requests: readonly BackendRequest[]): RequestGroup[] {
  const groups: RequestGroup[] = [];
  for (const request of requests) {
    const last = groups.at(-1);
    if (
      last &&
      last.plugin === request.plugin &&
      last.method === request.method &&
      last.path === request.path
    ) {
      last.count += 1;
    } else {
      groups.push({ ...request, count: 1 });
    }
  }
  return groups;
}
