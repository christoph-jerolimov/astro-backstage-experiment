import { Alert, Button, Flex } from '@backstage/ui';
import { useState } from 'react';

export default function AlertExample() {
  const [retried, setRetried] = useState(false);
  return (
    <Flex direction="column" gap="3">
      <Alert status="info" icon title="A new version of the template is available." />
      <Alert
        status="success"
        icon
        title="The component was created."
        description="It takes a minute until it is in the catalog."
      />
      <Alert status="warning" icon title="The entity has no owner." />
      <Alert
        status="danger"
        icon
        title={retried ? 'Still no answer from the catalog.' : 'The catalog did not answer.'}
        customActions={
          <Button size="small" variant="secondary" onPress={() => setRetried(true)}>
            Try again
          </Button>
        }
      />
    </Flex>
  );
}
