import { Button, Flex, Text } from '@backstage/ui';
import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { useState } from 'react';

export default function ButtonExample() {
  const [saving, setSaving] = useState(false);
  const [presses, setPresses] = useState(0);

  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  }

  return (
    <Flex direction="column" gap="4">
      {/* Three variants, for the main action of a page and for the others. */}
      <Flex gap="2" align="center">
        <Button variant="primary" onPress={() => setPresses(presses + 1)}>
          Primary
        </Button>
        <Button variant="secondary" onPress={() => setPresses(presses + 1)}>
          Secondary
        </Button>
        <Button variant="tertiary" onPress={() => setPresses(presses + 1)}>
          Tertiary
        </Button>
        <Text role="status">Pressed {presses} times</Text>
      </Flex>
      <Flex gap="2" align="center">
        <Button size="small" iconStart={<RiAddLine />}>
          Small, with an icon
        </Button>
        <Button variant="secondary" destructive iconStart={<RiDeleteBinLine />}>
          Delete
        </Button>
        <Button variant="secondary" isDisabled>
          Disabled
        </Button>
        {/* A pending button keeps its size and ignores presses. */}
        <Button variant="primary" isPending={saving} onPress={save}>
          Save
        </Button>
      </Flex>
    </Flex>
  );
}
