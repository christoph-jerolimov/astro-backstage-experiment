import { RELATION_OWNED_BY, stringifyEntityRef } from '@backstage/catalog-model';
import { createFrontendPlugin, useRouteRef } from '@backstage/frontend-plugin-api';
import { EntityInfoCard, getEntityRelations, useEntity } from '@backstage/plugin-catalog-react';
import { EntityCardBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Link, Text } from '@backstage/ui';
import { RiPhoneLine } from '@remixicon/react';
import { onCallApi, rootRouteRef, shiftsPage, useShifts } from './step2';

function OnCallCard() {
  // The entity of the page that the card is on.
  const { entity } = useEntity();
  const { shifts, error } = useShifts();
  // The path of the page of this plugin. The card does not know that it is `/on-call`,
  // and an app can give the page another path.
  const shiftsLink = useRouteRef(rootRouteRef);

  const owners = getEntityRelations(entity, RELATION_OWNED_BY).map((owner) =>
    stringifyEntityRef(owner),
  );
  const shift = shifts?.find((candidate) => owners.includes(candidate.team));

  return (
    <EntityInfoCard title="On call">
      {shifts && (
        <Text as="p">
          {shift
            ? `${shift.person} is on call until ${shift.until}.`
            : 'Nobody is on call for the owner of this component.'}
        </Text>
      )}
      {error && <Text as="p">The shifts are not available.</Text>}
      {shiftsLink && <Link href={shiftsLink()}>All shifts</Link>}
    </EntityInfoCard>
  );
}

/** The card is an extension of this plugin that the catalog plugin shows on its pages. */
export const onCallCard = EntityCardBlueprint.make({
  params: {
    // In the narrow column of the overview.
    type: 'info',
    // Only components have the card.
    filter: { kind: 'component' },
    loader: async () => <OnCallCard />,
  },
});

export const onCallPlugin = createFrontendPlugin({
  pluginId: 'on-call',
  title: 'On call',
  icon: <RiPhoneLine />,
  extensions: [shiftsPage, onCallApi, onCallCard],
  routes: { root: rootRouteRef },
});
