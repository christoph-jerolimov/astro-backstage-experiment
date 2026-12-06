import {
  Button,
  ButtonIcon,
  DialogTrigger,
  Flex,
  Popover,
  Text,
  Tooltip,
  TooltipTrigger,
} from '@backstage/ui';
import { RiRefreshLine } from '@remixicon/react';

export default function TooltipExample() {
  return (
    <Flex gap="3" align="center">
      {/* A tooltip is a short text, for the pointer and for the keyboard focus. */}
      <TooltipTrigger delay={0}>
        <ButtonIcon icon={<RiRefreshLine />} aria-label="Refresh" variant="secondary" />
        <Tooltip>Load the entity again</Tooltip>
      </TooltipTrigger>
      {/* A popover opens with a press and can have any content. */}
      <DialogTrigger>
        <Button variant="secondary">Who owns this?</Button>
        <Popover>
          <Flex direction="column" gap="1" p="3">
            <Text weight="bold">Team Web</Text>
            <Text color="secondary">Ask in the channel of the team.</Text>
          </Flex>
        </Popover>
      </DialogTrigger>
    </Flex>
  );
}
