import { createApiRef } from '@backstage/frontend-plugin-api';

export interface Service {
  name: string;
  title: string;
  /** The last release. A service that was never released has none. */
  lastRelease?: { version: number; by: string };
}

export interface DeployApi {
  listServices(): Promise<Service[]>;
  /** Releases the next version of a service, and answers with its number. */
  deploy(name: string): Promise<number>;
  /** Compares the services with the catalog. It runs for a while. */
  sync(): Promise<number>;
}

export const deployApiRef = createApiRef<DeployApi>().with({ id: 'deploy', pluginId: 'deploy' });

const services: Service[] = [
  { name: 'shop-api', title: 'Shop API', lastRelease: { version: 42, by: 'Grace' } },
  { name: 'shop-frontend', title: 'Shop frontend', lastRelease: { version: 128, by: 'Ada' } },
  { name: 'invoice-worker', title: 'Invoice worker' },
];

/** The backend of the plugin for this post: an object in the browser, with a switch. */
export class FakeDeployBackend implements DeployApi {
  #down = false;
  #versions = new Map(services.map((service) => [service.name, service.lastRelease?.version]));
  #listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly isDown = () => this.#down;

  setDown(down: boolean) {
    this.#down = down;
    this.#listeners.forEach((listener) => listener());
  }

  /** Every request fails in the same way while the backend is down. */
  #request<T>(answer: () => T): Promise<T> {
    return this.#down
      ? Promise.reject(new Error('503 Service Unavailable'))
      : Promise.resolve(answer());
  }

  listServices() {
    return this.#request(() =>
      services.map((service) => {
        const version = this.#versions.get(service.name);
        return {
          ...service,
          lastRelease:
            version === undefined ? undefined : { version, by: service.lastRelease?.by ?? 'you' },
        };
      }),
    );
  }

  deploy(name: string) {
    return this.#request(() => {
      const version = (this.#versions.get(name) ?? 0) + 1;
      this.#versions.set(name, version);
      return version;
    });
  }

  sync() {
    return this.#request(() => services.length);
  }
}
