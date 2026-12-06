import {
  CellText,
  Flex,
  SearchField,
  Table,
  Text,
  useTable,
  type ColumnConfig,
} from '@backstage/ui';
import { useState } from 'react';

interface Component {
  id: string;
  name: string;
  owner: string;
  lifecycle: string;
}

const components: Component[] = [
  { id: '1', name: 'shop-frontend', owner: 'Team Web', lifecycle: 'production' },
  { id: '2', name: 'shop-api', owner: 'Team Backend', lifecycle: 'production' },
  { id: '3', name: 'invoice-worker', owner: 'Team Backend', lifecycle: 'experimental' },
  { id: '4', name: 'search-indexer', owner: 'Team Search', lifecycle: 'production' },
  { id: '5', name: 'legacy-cart', owner: 'Team Web', lifecycle: 'deprecated' },
];

const columns: ColumnConfig<Component>[] = [
  {
    id: 'name',
    label: 'Name',
    isRowHeader: true,
    isSortable: true,
    cell: (item) => <CellText title={item.name} />,
  },
  {
    id: 'owner',
    label: 'Owner',
    isSortable: true,
    cell: (item) => <CellText title={item.owner} />,
  },
  { id: 'lifecycle', label: 'Lifecycle', cell: (item) => <CellText title={item.lifecycle} /> },
];

export default function TableExample() {
  const [selected, setSelected] = useState<'all' | Set<string | number>>(new Set());
  // All rows are here, so the hook sorts, searches and makes the pages itself.
  const { tableProps, search } = useTable({
    mode: 'complete',
    data: components,
    paginationOptions: { pageSize: 3, pageSizeOptions: [3, 5] },
    initialSort: { column: 'name', direction: 'ascending' },
    sortFn: (rows, { column, direction }) =>
      [...rows].sort((a, b) => {
        const order = String(a[column as keyof Component]).localeCompare(
          String(b[column as keyof Component]),
        );
        return direction === 'descending' ? -order : order;
      }),
    searchFn: (rows, query) => rows.filter((row) => row.name.includes(query.toLowerCase())),
  });

  return (
    <Flex direction="column" gap="3">
      <SearchField
        aria-label="Search by name"
        placeholder="Search by name"
        value={search.value}
        onChange={search.onChange}
        style={{ maxWidth: 280 }}
      />
      <Table
        columnConfig={columns}
        {...tableProps}
        selection={{
          mode: 'multiple',
          selected,
          onSelectionChange: (keys) => setSelected(keys === 'all' ? 'all' : new Set(keys)),
        }}
        emptyState={<Text>No component for this search.</Text>}
      />
      <Text role="status">Selected rows: {selected === 'all' ? 'all' : selected.size}</Text>
    </Flex>
  );
}
