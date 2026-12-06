import { Flex, Text, ToggleButton, ToggleButtonGroup } from '@backstage/ui';
import { RiStarLine } from '@remixicon/react';
import { useState } from 'react';

export default function ToggleButtonExample() {
  const [starred, setStarred] = useState(false);
  const [view, setView] = useState('list');
  return (
    <Flex direction="column" gap="4" align="start">
      <Flex gap="3" align="center">
        <ToggleButton isSelected={starred} onChange={setStarred} iconStart={<RiStarLine />}>
          Star
        </ToggleButton>
        <Text>{starred ? 'Starred' : 'Not starred'}</Text>
      </Flex>
      <Flex gap="3" align="center">
        {/* A group with one selection works like radio buttons. */}
        <ToggleButtonGroup
          aria-label="View"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[view]}
          onSelectionChange={(keys) => setView(String([...keys][0]))}
        >
          <ToggleButton id="list">List</ToggleButton>
          <ToggleButton id="grid">Grid</ToggleButton>
          <ToggleButton id="graph">Graph</ToggleButton>
        </ToggleButtonGroup>
        <Text>The view is {view}</Text>
      </Flex>
    </Flex>
  );
}
