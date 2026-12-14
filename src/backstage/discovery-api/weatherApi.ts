import { createApiRef, type DiscoveryApi, type FetchApi } from '@backstage/frontend-plugin-api';

export interface Forecast {
  city: string;
  sky: string;
  /** The URL of the request, as the backend got it. */
  url: string;
}

export interface WeatherApi {
  getForecast(): Promise<Forecast>;
}

export const weatherApiRef = createApiRef<WeatherApi>().with({
  id: 'weather',
  pluginId: 'weather',
});

/** The client of the weather backend, as most plugins with a backend have one. */
export class WeatherClient implements WeatherApi {
  readonly #discoveryApi: DiscoveryApi;
  readonly #fetchApi: FetchApi;

  constructor(options: { discoveryApi: DiscoveryApi; fetchApi: FetchApi }) {
    this.#discoveryApi = options.discoveryApi;
    this.#fetchApi = options.fetchApi;
  }

  async getForecast(): Promise<Forecast> {
    // Asked before every request and not once in the constructor: the answer may change.
    const baseUrl = await this.#discoveryApi.getBaseUrl('weather');
    const response = await this.#fetchApi.fetch(`${baseUrl}/forecast`);
    if (!response.ok) {
      throw new Error(`${response.status} for ${response.url || `${baseUrl}/forecast`}`);
    }
    return response.json();
  }
}
