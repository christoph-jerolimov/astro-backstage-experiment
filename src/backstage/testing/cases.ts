import type { OnCallApi } from '../first-plugin/api';

/** One case of the test of the card: what the API answers, and the text that must appear. */
export interface CardCase {
  name: string;
  /** The fake API of the case. */
  api: OnCallApi;
  /** The text that the card must show on the page of the component `shop-api`. */
  expected: string;
}

// The component `shop-api` is owned by the team `group:default/team-backend`.
export const cardCases: CardCase[] = [
  {
    name: 'the owner has a shift',
    api: {
      getShifts: async () => [
        { team: 'group:default/team-web', person: 'Ada Lovelace', until: 'Friday' },
        { team: 'group:default/team-backend', person: 'Grace Hopper', until: 'Monday' },
      ],
    },
    expected: 'Grace Hopper is on call until Monday.',
  },
  {
    name: 'nobody is on call for the owner',
    api: {
      getShifts: async () => [
        { team: 'group:default/team-web', person: 'Ada Lovelace', until: 'Friday' },
      ],
    },
    expected: 'Nobody is on call for the owner of this component.',
  },
  {
    name: 'the API fails',
    api: {
      getShifts: async () => {
        throw new Error('The backend answered with the status 503');
      },
    },
    expected: 'The shifts are not available.',
  },
];
