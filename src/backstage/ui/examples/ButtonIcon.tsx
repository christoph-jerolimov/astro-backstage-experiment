import { ButtonIcon, ButtonLink, Flex } from '@backstage/ui';
import { RiExternalLinkLine, RiRefreshLine, RiSettings3Line } from '@remixicon/react';

export default function ButtonIconExample() {
  return (
    <Flex gap="2" align="center">
      {/* A button without a text needs a name for screen readers. */}
      <ButtonIcon icon={<RiRefreshLine />} aria-label="Refresh" variant="secondary" />
      <ButtonIcon icon={<RiSettings3Line />} aria-label="Settings" variant="tertiary" />
      {/* Looks like a button and is a link: it has an address, and opens in a new tab. */}
      <ButtonLink
        href="https://ui.backstage.io"
        target="_blank"
        variant="secondary"
        iconEnd={<RiExternalLinkLine />}
      >
        The docs of Backstage UI
      </ButtonLink>
    </Flex>
  );
}
