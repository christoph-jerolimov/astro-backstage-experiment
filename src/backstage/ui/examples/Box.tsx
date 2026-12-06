import { Box, Text } from '@backstage/ui';

/** The corners of the boxes, from the tokens of the theme. */
const radius = { borderRadius: 'var(--bui-radius-3)' };

export default function BoxExample() {
  return (
    // `bg="neutral"` is the next neutral background after the one around the box.
    <Box bg="neutral" p="4" style={radius}>
      <Text as="p">A box on the background of the app.</Text>
      <Box bg="neutral" p="4" mt="3" style={radius}>
        <Text as="p">A box in a box has the next background.</Text>
        <Box bg="neutral" p="4" mt="3" style={radius}>
          <Text as="p">And once more.</Text>
        </Box>
      </Box>
    </Box>
  );
}
