import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useAppNavigate,
  useAppSearchParams,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, SearchField, Text } from '@backstage/ui';
import { RiSearchLine } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { HeaderItemBlueprint } from './HeaderItemBlueprint';

const documents = [
  { title: 'orders', text: 'A service that accepts and tracks orders.' },
  { title: 'payments', text: 'A service that charges credit cards.' },
  { title: 'How to deploy', text: 'The documentation of the deployment of a service.' },
  { title: 'On-call handbook', text: 'What to do when the pager of the orders team rings.' },
];

const searchRouteRef = createRouteRef();

/** The field in the header. Enter opens the search page with the query in its address. */
function HeaderSearch() {
  const [query, setQuery] = useState('');
  const searchLink = useRouteRef(searchRouteRef);
  const navigate = useAppNavigate();

  const search = (event: FormEvent) => {
    event.preventDefault();
    navigate(`${searchLink?.() ?? '/search'}?query=${encodeURIComponent(query)}`);
  };

  return (
    <form role="search" onSubmit={search} style={{ width: '100%', maxWidth: '20rem' }}>
      <SearchField
        aria-label="Search"
        placeholder="Search"
        size="small"
        value={query}
        onChange={setQuery}
      />
    </form>
  );
}

function SearchPage() {
  const [params] = useAppSearchParams();
  const query = params.get('query') ?? '';
  const found = documents.filter((document) =>
    `${document.title} ${document.text}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <Text as="p" role="status">
          {query
            ? `${found.length} of ${documents.length} documents have "${query}".`
            : 'Type into the field in the header, and press Enter.'}
        </Text>
        <Flex direction="column" gap="1" role="list" aria-label="Results">
          {found.map((document) => (
            <Text key={document.title} as="p" role="listitem">
              <strong>{document.title}</strong>: {document.text}
            </Text>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

/** The search plugin has a page, and an item that puts its field on every page of the app. */
export const searchPlugin = createFrontendPlugin({
  pluginId: 'search',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/search',
        title: 'Search',
        icon: <RiSearchLine />,
        routeRef: searchRouteRef,
        loader: async () => <SearchPage />,
      },
    }),
    HeaderItemBlueprint.make({
      params: {
        position: 'center',
        loader: async () => <HeaderSearch />,
      },
    }),
  ],
});
