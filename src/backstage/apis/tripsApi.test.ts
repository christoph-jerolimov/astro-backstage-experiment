import { describe, expect, it } from 'vitest';
import { createTripsApi, imperialDistanceApi, metricDistanceApi } from './tripsApi';

describe('distance APIs', () => {
  it('formats kilometers', () => {
    expect(metricDistanceApi.format(289)).toBe('289 km');
    expect(metricDistanceApi.format(12.6)).toBe('13 km');
  });

  it('formats miles', () => {
    expect(imperialDistanceApi.format(160.9344)).toBe('100 mi');
    expect(imperialDistanceApi.format(289)).toBe('180 mi');
  });
});

describe('createTripsApi', () => {
  it('formats the trips with the distance API it gets', () => {
    const tripsApi = createTripsApi({ format: (kilometers) => `${kilometers / 1000} Mm` });

    expect(tripsApi.getTrips()[0]).toEqual({ from: 'Berlin', to: 'Hamburg', distance: '0.289 Mm' });
    expect(tripsApi.getTotalDistance()).toBe('1.287 Mm');
  });

  it('converts the total, not the rounded distances of the trips', () => {
    expect(createTripsApi(metricDistanceApi).getTotalDistance()).toBe('1287 km');
    expect(createTripsApi(imperialDistanceApi).getTotalDistance()).toBe('800 mi');
  });
});
