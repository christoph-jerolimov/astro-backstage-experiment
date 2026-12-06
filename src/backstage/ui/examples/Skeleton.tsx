import { Button, Flex, Skeleton, Text } from '@backstage/ui';
import { useState } from 'react';

export default function SkeletonExample() {
  const [loaded, setLoaded] = useState(false);
  return (
    <Flex direction="column" gap="3" align="start">
      {loaded ? (
        <Flex direction="column" gap="2">
          <Text as="p" weight="bold">
            Shop frontend
          </Text>
          <Text as="p">The website of the shop.</Text>
        </Flex>
      ) : (
        // Placeholders with the size of what is loading.
        <Flex direction="column" gap="2">
          <Skeleton width={140} height={20} />
          <Skeleton width={220} height={20} />
        </Flex>
      )}
      <Button variant="secondary" onPress={() => setLoaded(!loaded)}>
        {loaded ? 'Load again' : 'Finish loading'}
      </Button>
    </Flex>
  );
}
