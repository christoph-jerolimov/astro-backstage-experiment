import { Button, Flex, Menu, MenuItem, MenuSeparator, MenuTrigger, Text } from '@backstage/ui';
import { RiDeleteBinLine, RiFileCopyLine, RiPencilLine } from '@remixicon/react';
import { useState } from 'react';

export default function MenuExample() {
  const [last, setLast] = useState('nothing');
  return (
    <Flex gap="3" align="center">
      <MenuTrigger>
        <Button variant="secondary">Actions</Button>
        <Menu onAction={(key) => setLast(String(key))}>
          <MenuItem id="edit" iconStart={<RiPencilLine />}>
            Edit
          </MenuItem>
          <MenuItem id="copy" iconStart={<RiFileCopyLine />}>
            Copy the entity ref
          </MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" iconStart={<RiDeleteBinLine />} color="danger">
            Delete
          </MenuItem>
        </Menu>
      </MenuTrigger>
      <Text role="status">The last action was: {last}.</Text>
    </Flex>
  );
}
