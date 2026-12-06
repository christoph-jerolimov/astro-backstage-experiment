import { Button, Flex, Tag, TagGroup, Text } from '@backstage/ui';
import { RiCodeLine } from '@remixicon/react';
import { useState } from 'react';

const allTags = ['react', 'typescript', 'java', 'go'];

export default function TagGroupExample() {
  const [tags, setTags] = useState(allTags);
  return (
    <Flex direction="column" gap="4" align="start">
      <TagGroup aria-label="Languages">
        <Tag icon={<RiCodeLine />}>typescript</Tag>
        <Tag href="https://go.dev">go, a link</Tag>
        <Tag size="small">small</Tag>
      </TagGroup>
      {/* With `onRemove`, every tag has a button that removes it. */}
      <TagGroup
        aria-label="Tags of the component"
        items={tags.map((tag) => ({ id: tag }))}
        onRemove={(keys) => setTags(tags.filter((tag) => !keys.has(tag)))}
        renderEmptyState={() => <Text color="secondary">No tags.</Text>}
      >
        {(item) => <Tag id={item.id}>{item.id}</Tag>}
      </TagGroup>
      <Button variant="secondary" size="small" onPress={() => setTags(allTags)}>
        Add all tags again
      </Button>
    </Flex>
  );
}
