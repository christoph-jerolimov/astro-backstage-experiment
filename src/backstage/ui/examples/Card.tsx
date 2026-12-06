import { Card, CardBody, CardFooter, CardHeader, Grid, Text } from '@backstage/ui';
import { useState } from 'react';

export default function CardExample() {
  const [presses, setPresses] = useState(0);
  return (
    <Grid.Root columns={{ initial: '1', sm: '2' }} gap="4">
      <Card>
        <CardHeader>
          <Text weight="bold">Shop frontend</Text>
        </CardHeader>
        <CardBody>
          <Text>The website of the shop.</Text>
        </CardBody>
        <CardFooter>
          <Text variant="body-small" color="secondary">
            Owned by Team Web
          </Text>
        </CardFooter>
      </Card>
      {/* With `onPress` or `href`, the whole card is a button or a link. */}
      <Card onPress={() => setPresses(presses + 1)} label="Count a press">
        <CardHeader>
          <Text weight="bold">A card to press</Text>
        </CardHeader>
        <CardBody>
          <Text>Pressed {presses} times.</Text>
        </CardBody>
      </Card>
    </Grid.Root>
  );
}
