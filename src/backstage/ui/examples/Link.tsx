import { Flex, Link, Text } from '@backstage/ui';

export default function LinkExample() {
  return (
    <Flex direction="column" gap="2" align="start">
      <Text as="p">
        A link in a text: <Link href="https://backstage.io">backstage.io</Link>.
      </Text>
      <Link href="https://ui.backstage.io" variant="body-large" weight="bold" standalone>
        A link that stands alone
      </Link>
      <Link href="https://backstage.io/docs" color="secondary" target="_blank">
        A link in the secondary color, in a new tab
      </Link>
    </Flex>
  );
}
