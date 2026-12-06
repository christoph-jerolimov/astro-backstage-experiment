import { Checkbox, CheckboxGroup, Flex, Radio, RadioGroup, Switch, Text } from '@backstage/ui';
import { useState } from 'react';

export default function ChoicesExample() {
  const [kinds, setKinds] = useState(['component']);
  const [owner, setOwner] = useState('mine');
  const [orphans, setOrphans] = useState(false);
  return (
    <Flex direction="column" gap="4">
      <CheckboxGroup label="Kinds" value={kinds} onChange={setKinds} orientation="horizontal">
        <Checkbox value="component">Component</Checkbox>
        <Checkbox value="api">API</Checkbox>
        <Checkbox value="system">System</Checkbox>
      </CheckboxGroup>
      <RadioGroup label="Owner" value={owner} onChange={setOwner}>
        <Radio value="mine">Owned by me</Radio>
        <Radio value="team">Owned by my team</Radio>
        <Radio value="all">All</Radio>
      </RadioGroup>
      <Switch label="Show orphans" isSelected={orphans} onChange={setOrphans} />
      <Text role="status">
        Kinds: {kinds.join(', ') || 'none'}. Owner: {owner}. Orphans: {orphans ? 'shown' : 'hidden'}
        .
      </Text>
    </Flex>
  );
}
