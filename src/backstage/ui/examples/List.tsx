import { List, ListRow, MenuItem, Text } from '@backstage/ui';
import { RiBookOpenLine, RiGitRepositoryLine, RiServerLine } from '@remixicon/react';
import { useState } from 'react';

export default function ListExample() {
  const [last, setLast] = useState('nothing');
  return (
    <>
      <List aria-label="Links of the component" style={{ maxWidth: 420 }}>
        <ListRow
          id="repository"
          icon={<RiGitRepositoryLine />}
          description="github.com/example/shop"
          // The items of a menu at the end of the row.
          menuItems={
            <>
              <MenuItem onAction={() => setLast('Copy the address')}>Copy the address</MenuItem>
              <MenuItem onAction={() => setLast('Remove the link')} color="danger">
                Remove the link
              </MenuItem>
            </>
          }
        >
          Repository
        </ListRow>
        <ListRow id="docs" icon={<RiBookOpenLine />} description="How to run the shop">
          Documentation
        </ListRow>
        <ListRow id="dashboard" icon={<RiServerLine />} description="Requests and errors">
          Dashboard
        </ListRow>
      </List>
      <Text as="p" role="status" style={{ marginTop: 12 }}>
        The last action was: {last}.
      </Text>
    </>
  );
}
