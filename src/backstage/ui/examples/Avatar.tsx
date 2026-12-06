import { Avatar, Flex } from '@backstage/ui';

/** A picture for the example. An address that loads no picture shows the initials. */
const picture =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#4f46e5"/><circle cx="4" cy="3" r="1.5" fill="#fff"/><path d="M1 8a3 3 0 0 1 6 0" fill="#fff"/></svg>',
  );

export default function AvatarExample() {
  return (
    <Flex gap="3" align="center">
      <Avatar src={picture} name="Ada Lovelace" size="small" />
      <Avatar src={picture} name="Ada Lovelace" />
      <Avatar src={picture} name="Ada Lovelace" size="large" />
      <Avatar src="" name="Grace Hopper" size="large" />
    </Flex>
  );
}
