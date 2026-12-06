import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  Flex,
  Text,
} from '@backstage/ui';
import { useState } from 'react';

export default function DialogExample() {
  const [deleted, setDeleted] = useState(false);
  return (
    <Flex gap="3" align="center">
      {/* The trigger opens the dialog for the button that is its first child. */}
      <DialogTrigger>
        <Button variant="secondary" destructive isDisabled={deleted}>
          Delete the component
        </Button>
        <Dialog width={420}>
          <DialogHeader>Delete shop-frontend?</DialogHeader>
          <DialogBody>
            <Text as="p">The component leaves the catalog. Its repository stays.</Text>
          </DialogBody>
          <DialogFooter>
            {/* A button with the slot `close` closes the dialog. */}
            <Button variant="secondary" slot="close">
              Cancel
            </Button>
            <Button variant="primary" destructive slot="close" onPress={() => setDeleted(true)}>
              Delete
            </Button>
          </DialogFooter>
        </Dialog>
      </DialogTrigger>
      <Text role="status">{deleted ? 'The component is deleted.' : 'The component exists.'}</Text>
    </Flex>
  );
}
