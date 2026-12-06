import { Flex, Select, Text } from '@backstage/ui';
import { useState } from 'react';

const lifecycles = [
  { id: 'experimental', label: 'Experimental' },
  { id: 'production', label: 'Production' },
  { id: 'deprecated', label: 'Deprecated' },
];

const tags = [
  { id: 'react', label: 'React' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'java', label: 'Java' },
  { id: 'go', label: 'Go' },
];

export default function SelectExample() {
  const [lifecycle, setLifecycle] = useState('production');
  const [selectedTags, setSelectedTags] = useState(['react']);
  return (
    <Flex direction="column" gap="4" style={{ maxWidth: 360 }}>
      <Select
        label="Lifecycle"
        options={lifecycles}
        value={lifecycle}
        onChange={(value) => setLifecycle(String(value))}
      />
      <Text role="status">The lifecycle is {lifecycle}.</Text>
      {/* More than one value, and a field to search the options. */}
      <Select
        label="Tags"
        selectionMode="multiple"
        searchable
        searchPlaceholder="Search tags"
        options={tags}
        value={selectedTags}
        onChange={(value) => setSelectedTags((value as string[]) ?? [])}
      />
      <Text>The tags are {selectedTags.join(', ') || 'empty'}.</Text>
    </Flex>
  );
}
