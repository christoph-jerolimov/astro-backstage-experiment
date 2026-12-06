import { createApiRef, type FetchApi } from '@backstage/frontend-plugin-api';

/** Who is on call for a team, and how long. */
export interface Shift {
  /** The entity ref of a group, like `group:default/team-web`. */
  team: string;
  person: string;
  until: string;
}

/** What the components of the plugin need. They know this interface, and not the client. */
export interface OnCallApi {
  getShifts(): Promise<Shift[]>;
}

/** The key that a component asks for with `useApi`. */
export const onCallApiRef = createApiRef<OnCallApi>().with({
  id: 'on-call',
  pluginId: 'on-call',
});

/** The implementation for a real app: it asks the backend of the plugin. */
export class OnCallClient implements OnCallApi {
  readonly #fetchApi: FetchApi;

  constructor(options: { fetchApi: FetchApi }) {
    this.#fetchApi = options.fetchApi;
  }

  async getShifts(): Promise<Shift[]> {
    // `plugin://on-call` is the address of the backend plugin with the same ID. The fetch
    // API of the app makes a URL of it, and adds the token of the user.
    const response = await this.#fetchApi.fetch('plugin://on-call/shifts');
    if (!response.ok) {
      throw new Error(`The backend answered with the status ${response.status}`);
    }
    const { items } = await response.json();
    return items;
  }
}
