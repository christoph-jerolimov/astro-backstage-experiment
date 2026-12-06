import { RELATION_OWNED_BY, stringifyEntityRef } from '@backstage/catalog-model';
import { Content, Header, InfoCard, Link, Page } from '@backstage/core-components';
import {
  createApiFactory,
  createApiRef,
  createComponentExtension,
  createPlugin,
  createRoutableExtension,
  createRouteRef,
  fetchApiRef,
  useApi,
  useRouteRef,
} from '@backstage/core-plugin-api';
import { EntityRefLink, getEntityRelations, useEntity } from '@backstage/plugin-catalog-react';
import { useEffect, useState } from 'react';
import { OnCallClient, type OnCallApi, type Shift } from '../first-plugin/api';

// The "On call" plugin as a plugin for the old frontend system. Everything that it uses
// of the framework comes from `@backstage/core-plugin-api`.

export const rootRouteRef = createRouteRef({ id: 'on-call' });

export const onCallApiRef = createApiRef<OnCallApi>({ id: 'plugin.on-call.service' });

function useShifts() {
  const onCallApi = useApi(onCallApiRef);
  const [state, setState] = useState<{ shifts?: Shift[]; error?: Error }>({});

  useEffect(() => {
    let active = true;
    onCallApi.getShifts().then(
      (shifts) => active && setState({ shifts }),
      (error) => active && setState({ error }),
    );
    return () => {
      active = false;
    };
  }, [onCallApi]);

  return state;
}

export function ShiftsList() {
  const { shifts, error } = useShifts();
  if (error) return <p role="alert">The shifts are not available: {error.message}</p>;
  if (!shifts) return null;
  return (
    <ul aria-label="Shifts">
      {shifts.map((shift) => (
        <li key={shift.team}>
          <EntityRefLink entityRef={shift.team} />: {shift.person} until {shift.until}
        </li>
      ))}
    </ul>
  );
}

/** A page of the old system brings its own header. */
export function ShiftsPage() {
  return (
    <Page themeId="tool">
      <Header title="On call" subtitle="Who to call when a service is down" />
      <Content>
        <ShiftsList />
      </Content>
    </Page>
  );
}

export function OnCallCard() {
  const { entity } = useEntity();
  const { shifts, error } = useShifts();
  // In the old system the hook returns the function, or throws.
  const shiftsLink = useRouteRef(rootRouteRef);

  const owners = getEntityRelations(entity, RELATION_OWNED_BY).map((owner) =>
    stringifyEntityRef(owner),
  );
  const shift = shifts?.find((candidate) => owners.includes(candidate.team));

  return (
    <InfoCard title="On call">
      {shifts && (
        <p>
          {shift
            ? `${shift.person} is on call until ${shift.until}.`
            : 'Nobody is on call for the owner of this component.'}
        </p>
      )}
      {error && <p>The shifts are not available.</p>}
      <Link to={shiftsLink()}>All shifts</Link>
    </InfoCard>
  );
}

export const onCallPlugin = createPlugin({
  id: 'on-call',
  // The APIs are an option of the plugin.
  apis: [
    createApiFactory({
      api: onCallApiRef,
      deps: { fetchApi: fetchApiRef },
      factory: ({ fetchApi }) => new OnCallClient({ fetchApi }),
    }),
  ],
  routes: { root: rootRouteRef },
});

// The extensions of the old system are React components. The app puts them in its code:
// `<Route path="/on-call" element={<OnCallPage />} />` in `App.tsx`, and
// `<EntityOnCallCard />` in the `EntityPage.tsx`.
export const OnCallPage = onCallPlugin.provide(
  createRoutableExtension({
    name: 'OnCallPage',
    component: async () => ShiftsPage,
    mountPoint: rootRouteRef,
  }),
);

export const EntityOnCallCard = onCallPlugin.provide(
  createComponentExtension({
    name: 'EntityOnCallCard',
    component: { lazy: async () => OnCallCard },
  }),
);
