import { Flex, SearchField, Text } from '@backstage/ui';
import { useState } from 'react';

const components = ['shop-frontend', 'shop-api', 'invoice-worker', 'search-indexer'];

export default function SearchFieldExample() {
  const [query, setQuery] = useState('');
  const found = components.filter((component) => component.includes(query.toLowerCase()));
  return (
    <Flex direction="column" gap="3" style={{ maxWidth: 360 }}>
      {/* The field has a button to clear it, and Escape does the same. */}
      <SearchField
        aria-label="Search components"
        placeholder="Search components"
        onChange={setQuery}
      />
      <Flex direction="column" gap="1" role="list" aria-label="Components">
        {found.map((component) => (
          <Text key={component} role="listitem">
            {component}
          </Text>
        ))}
      </Flex>
      {found.length === 0 && <Text color="secondary">No component for this search.</Text>}
    </Flex>
  );
}
