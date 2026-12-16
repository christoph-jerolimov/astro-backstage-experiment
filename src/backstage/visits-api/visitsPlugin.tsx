import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  useAppLocation,
} from '@backstage/frontend-plugin-api';
import { visitsApiRef, type Visit } from '@backstage/plugin-home';
import {
  Box,
  Button,
  ButtonLink,
  CellText,
  Flex,
  Select,
  Table,
  Text,
  TextField,
  type ColumnConfig,
} from '@backstage/ui';
import { RiBookOpenLine, RiFootprintLine } from '@remixicon/react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { visitQueries } from './visitQueries';
import { guides } from './visitRules';

const columns: ColumnConfig<Visit>[] = [
  {
    id: 'name',
    label: 'Name',
    isRowHeader: true,
    cell: (visit) => <CellText title={visit.name} />,
  },
  { id: 'pathname', label: 'Path', cell: (visit) => <CellText title={visit.pathname} /> },
  { id: 'hits', label: 'Hits', cell: (visit) => <CellText title={String(visit.hits)} /> },
  {
    id: 'timestamp',
    label: 'Last visit (UTC)',
    // The timestamp is a number, the milliseconds since 1970.
    cell: (visit) => (
      <CellText title={new Date(visit.timestamp).toISOString().slice(0, 16).replace('T', ' ')} />
    ),
  },
];

function VisitsPage() {
  const visitsApi = useApi(visitsApiRef);
  const [query, setQuery] = useState(Object.keys(visitQueries)[0]);
  const [visits, setVisits] = useState<Visit[]>();
  const [name, setName] = useState('Testing a service');
  const [pathname, setPathname] = useState('/guides/testing');
  const [saved, setSaved] = useState<string>();

  // The API has no way to tell about new visits, the page asks when it needs the list.
  const load = useCallback(
    () => visitsApi.list(visitQueries[query]()).then(setVisits),
    [visitsApi, query],
  );
  useEffect(() => void load(), [load]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    // What the visit listener does for every page that the user opens.
    const visit = await visitsApi.save({ visit: { name, pathname } });
    // `VisitsStorageApi` returns a visit without an ID when `canSave` says no.
    setSaved(
      visit.id
        ? `Saved "${visit.name}" at ${visit.pathname}, it has ${visit.hits} hits.`
        : `The API did not save a visit of ${visit.pathname}.`,
    );
    await load();
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Select
          label="Query"
          size="small"
          options={Object.keys(visitQueries).map((value) => ({ value, label: value }))}
          value={query}
          onChange={(value) => setQuery(String(value))}
        />
        {visits && (
          <Table
            columnConfig={columns}
            data={visits}
            pagination={{ type: 'none' }}
            emptyState={<Text>No visits for this query.</Text>}
          />
        )}
        <form onSubmit={save}>
          <Flex gap="3" align="end">
            <TextField label="Name" size="small" value={name} onChange={setName} />
            <TextField label="Pathname" size="small" value={pathname} onChange={setPathname} />
            <Button type="submit" size="small" variant="primary">
              Save a visit
            </Button>
          </Flex>
        </form>
        {saved && (
          <Text as="p" role="status">
            {saved}
          </Text>
        )}
      </Flex>
    </Box>
  );
}

/** A guide with two steps. The page does nothing with the visits API, the listener does. */
function GuidePage({ path }: { path: string }) {
  const { pathname } = useAppLocation();
  const second = pathname.endsWith('/step-2');
  return (
    <Box p="4">
      <Flex direction="column" gap="3" align="start">
        <Text as="p" role="status">
          {guides[path]}, step {second ? 2 : 1} of 2. The path of this page is{' '}
          <code>{pathname}</code>.
        </Text>
        <ButtonLink size="small" variant="secondary" href={second ? path : `${path}/step-2`}>
          {second ? 'Back to step 1' : 'Go to step 2'}
        </ButtonLink>
      </Flex>
    </Box>
  );
}

const visitsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Visits',
    icon: <RiFootprintLine />,
    routeRef: createRouteRef(),
    loader: async () => <VisitsPage />,
  },
});

const guidePages = Object.keys(guides).map((path) =>
  PageBlueprint.make({
    name: path.split('/')[2],
    params: {
      path,
      title: path.endsWith('deploying') ? 'Deploying' : 'Testing',
      icon: <RiBookOpenLine />,
      routeRef: createRouteRef(),
      loader: async () => <GuidePage path={path} />,
    },
  }),
);

export const visitsPlugin = createFrontendPlugin({
  pluginId: 'guides',
  extensions: [visitsPage, ...guidePages],
});
