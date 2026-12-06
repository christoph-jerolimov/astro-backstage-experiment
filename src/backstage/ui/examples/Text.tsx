import { Flex, Text } from '@backstage/ui';

export default function TextExample() {
  return (
    <Flex direction="column" gap="2">
      <Text as="h3" variant="title-medium">
        A title
      </Text>
      <Text as="p" variant="body-large">
        A large text for an introduction.
      </Text>
      <Text as="p">The default is the variant body-medium.</Text>
      <Text as="p" variant="body-small" color="secondary">
        A small text in the secondary color.
      </Text>
      <Text as="p" weight="bold" color="danger">
        A bold text in the color for errors.
      </Text>
      <Text as="p" truncate style={{ maxWidth: 260 }}>
        A text that is too long for its line ends with three dots.
      </Text>
    </Flex>
  );
}
