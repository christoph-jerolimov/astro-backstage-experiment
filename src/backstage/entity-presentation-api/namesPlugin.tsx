import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import {
  EntityDisplayName,
  entityPresentationApiRef,
  EntityRefLink,
  useEntityPresentation,
} from '@backstage/plugin-catalog-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiPriceTag3Line } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { watchPresentation, type PresentationStep } from './watchPresentation';

/** The page only knows these refs. The last one is not in the catalog. */
const entityRefs = [
  'component:default/shop-api',
  'component:default/invoice-worker',
  'group:default/team-backend',
  'user:default/ada',
];

function NameRow({ entityRef }: { entityRef: string }) {
  // The hook returns the snapshot, and renders again when the API has a better one.
  const { primaryTitle, secondaryTitle } = useEntityPresentation(entityRef);
  return (
    <Flex direction="column" gap="1" role="listitem" aria-label={entityRef}>
      <Text weight="bold">
        <code>{entityRef}</code>
      </Text>
      <Text>
        EntityRefLink: <EntityRefLink entityRef={entityRef} />
      </Text>
      <Text>
        EntityDisplayName: <EntityDisplayName entityRef={entityRef} hideIcon />
      </Text>
      <Text>
        useEntityPresentation: {primaryTitle}
        {secondaryTitle && <Text color="secondary"> ({secondaryTitle})</Text>}
      </Text>
    </Flex>
  );
}

/** Calls the API without the hook, and lists the titles in the order they arrive. */
function PresentationLog({ entityRef }: { entityRef: string }) {
  const entityPresentationApi = useApi(entityPresentationApiRef);
  const [calls, setCalls] = useState(1);
  const [steps, setSteps] = useState<PresentationStep[]>([]);

  useEffect(
    () =>
      watchPresentation(entityPresentationApi, entityRef, (step) =>
        setSteps((before) => [...before, step]),
      ),
    // Every click on the button calls `forEntity` again.
    [entityPresentationApi, entityRef, calls],
  );

  return (
    <Flex direction="column" gap="2">
      <Text weight="bold">
        <code>forEntity('{entityRef}')</code>
      </Text>
      <Flex direction="column" gap="1" role="list" aria-label="Titles">
        {steps.map((step, index) => (
          <Text key={index} role="listitem">
            {step.from}: {step.title}
          </Text>
        ))}
      </Flex>
      <Flex>
        <Button size="small" variant="secondary" onPress={() => setCalls(calls + 1)}>
          Ask again
        </Button>
      </Flex>
    </Flex>
  );
}

function NamesPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="3" role="list" aria-label="Entities">
          {entityRefs.map((entityRef) => (
            <NameRow key={entityRef} entityRef={entityRef} />
          ))}
        </Flex>
        <PresentationLog entityRef="group:default/team-web" />
      </Flex>
    </Box>
  );
}

const namesPage = PageBlueprint.make({
  params: {
    path: '/names',
    title: 'Names',
    icon: <RiPriceTag3Line />,
    routeRef: createRouteRef(),
    loader: async () => <NamesPage />,
  },
});

export const namesPlugin = createFrontendPlugin({
  pluginId: 'names',
  extensions: [namesPage],
});
