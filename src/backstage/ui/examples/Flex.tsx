import { Box, Flex, Text } from '@backstage/ui';

function Item({ children }: { children: string }) {
  return (
    <Box bg="neutral" p="3" style={{ borderRadius: 'var(--bui-radius-2)' }}>
      <Text>{children}</Text>
    </Box>
  );
}

export default function FlexExample() {
  return (
    <Flex direction="column" gap="4">
      {/* A row is the default. `gap` is a step of the spacing scale. */}
      <Flex gap="2">
        <Item>One</Item>
        <Item>Two</Item>
        <Item>Three</Item>
      </Flex>
      <Flex justify="between" align="center">
        <Item>At the start</Item>
        <Item>At the end</Item>
      </Flex>
      {/* A column on a small screen, a row from the breakpoint `sm` on. */}
      <Flex direction={{ initial: 'column', sm: 'row' }} gap="2">
        <Item>A column on a phone</Item>
        <Item>A row on a desktop</Item>
      </Flex>
    </Flex>
  );
}
