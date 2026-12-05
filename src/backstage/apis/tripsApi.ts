import { createApiRef } from '@backstage/frontend-plugin-api';

/** Formats a distance for the reader. */
export interface DistanceApi {
  format(kilometers: number): string;
}

export interface Trip {
  from: string;
  to: string;
  distance: string;
}

export interface TripsApi {
  getTrips(): Trip[];
  getTotalDistance(): string;
}

/** An API ref is the key of a utility API: its ID, and the type of its implementation. */
export const distanceApiRef = createApiRef<DistanceApi>().with({
  id: 'distance',
  pluginId: 'trips',
});

export const tripsApiRef = createApiRef<TripsApi>().with({ id: 'trips', pluginId: 'trips' });

export const metricDistanceApi: DistanceApi = {
  format: (kilometers) => `${Math.round(kilometers)} km`,
};

export const imperialDistanceApi: DistanceApi = {
  format: (kilometers) => `${Math.round(kilometers / 1.609344)} mi`,
};

const trips = [
  { from: 'Berlin', to: 'Hamburg', kilometers: 289 },
  { from: 'Hamburg', to: 'Cologne', kilometers: 425 },
  { from: 'Cologne', to: 'Munich', kilometers: 573 },
];

/** The trips API leaves the formatting to the distance API, whatever implementation it has. */
export function createTripsApi(distanceApi: DistanceApi): TripsApi {
  return {
    getTrips: () =>
      trips.map(({ from, to, kilometers }) => ({
        from,
        to,
        distance: distanceApi.format(kilometers),
      })),
    getTotalDistance: () =>
      distanceApi.format(trips.reduce((total, trip) => total + trip.kilometers, 0)),
  };
}
