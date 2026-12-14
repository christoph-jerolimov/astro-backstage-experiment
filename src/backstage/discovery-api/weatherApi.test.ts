import { describe, expect, it } from 'vitest';
import { GatewayDiscovery } from './gatewayDiscovery';
import { WeatherClient } from './weatherApi';
import { weatherBackend } from './weatherBackend';

const fetchApi = { fetch: weatherBackend };

describe('GatewayDiscovery', () => {
  it('builds the base URL of a plugin, without a slash at the end', async () => {
    const discoveryApi = new GatewayDiscovery('https://gateway.example.com/');
    expect(await discoveryApi.getBaseUrl('catalog')).toBe('https://gateway.example.com/catalog/v1');
    expect(await discoveryApi.getBaseUrl('my plugin')).toBe(
      'https://gateway.example.com/my%20plugin/v1',
    );
  });
});

describe('WeatherClient', () => {
  it('sends the request to the address that the discovery API gives', async () => {
    const client = new WeatherClient({
      discoveryApi: new GatewayDiscovery('https://gateway.example.com'),
      fetchApi,
    });
    expect(await client.getForecast()).toEqual({
      city: 'Hamburg',
      sky: 'Rain',
      url: 'https://gateway.example.com/weather/v1/forecast',
    });
  });

  it('asks the discovery API again for every request', async () => {
    let region = 'eu';
    const client = new WeatherClient({
      discoveryApi: { getBaseUrl: async (id) => `https://${region}.example.com/api/${id}` },
      fetchApi,
    });
    expect((await client.getForecast()).url).toBe('https://eu.example.com/api/weather/forecast');
    region = 'us';
    expect((await client.getForecast()).url).toBe('https://us.example.com/api/weather/forecast');
  });

  it('throws for an answer that is not ok', async () => {
    const client = new WeatherClient({
      discoveryApi: new GatewayDiscovery('https://gateway.example.com'),
      fetchApi: { fetch: async () => new Response('Down', { status: 503 }) },
    });
    await expect(client.getForecast()).rejects.toThrow('503');
  });
});
