import { Box, Grid, Text } from '@backstage/ui';

function Item({ children }: { children: string }) {
  return (
    <Box bg="neutral" p="3" style={{ borderRadius: 'var(--bui-radius-2)' }}>
      <Text>{children}</Text>
    </Box>
  );
}

export default function GridExample() {
  return (
    // One column on a small screen, three from the breakpoint `sm` on.
    <Grid.Root columns={{ initial: '1', sm: '3' }} gap="2">
      <Grid.Item colSpan={{ initial: '1', sm: '2' }}>
        <Item>Two columns wide</Item>
      </Grid.Item>
      <Item>One</Item>
      <Item>One</Item>
      <Item>One</Item>
      <Item>One</Item>
    </Grid.Root>
  );
}
