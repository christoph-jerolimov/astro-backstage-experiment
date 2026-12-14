import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  useTranslationRef,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Link, Text, ToggleButton, ToggleButtonGroup } from '@backstage/ui';
import { RiCake3Line } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { bakeryTranslationRef } from './bakeryTranslationRef';
import { receiptNow, receiptWhenReady, type Receipt } from './receipt';

const languageNames: Record<string, string> = { en: 'English', de: 'Deutsch' };
const priceOfRoll = 0.8;

function LanguageSwitch() {
  const { t } = useTranslationRef(bakeryTranslationRef);
  // The translation API has no language of its own. It follows the language API.
  const languageApi = useApi(coreApis.appLanguage);
  const [language, setLanguage] = useState(languageApi.getLanguage().language);
  useEffect(() => {
    const subscription = languageApi.language$().subscribe((next) => setLanguage(next.language));
    return () => subscription.unsubscribe();
  }, [languageApi]);

  return (
    <ToggleButtonGroup
      aria-label={t('page.language')}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[language]}
      onSelectionChange={(keys) => languageApi.setLanguage(String([...keys][0]))}
    >
      {languageApi.getAvailableLanguages().languages.map((available) => (
        <ToggleButton key={available} id={available} size="small">
          {languageNames[available] ?? available}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

function Basket({ count, onChange }: { count: number; onChange: (count: number) => void }) {
  // The hook asks the translation API, waits for the messages of the language, and renders
  // the component again when the language changes.
  const { t } = useTranslationRef(bakeryTranslationRef);

  return (
    <Flex direction="column" gap="2" align="start">
      <Text as="p" variant="title-small">
        {t('page.greeting', { name: 'Ada' })}
      </Text>
      <Text as="p" role="status" aria-label="Basket">
        {/* `count` picks `rolls_one` or `rolls_other`, and is a value of the message too. */}
        {count === 0 ? t('basket.empty') : t('basket.rolls', { count })}{' '}
        {count > 0 && t('basket.total', { total: count * priceOfRoll })}
      </Text>
      <Flex gap="2">
        <Button size="small" variant="secondary" onPress={() => onChange(count + 1)}>
          {t('basket.add')}
        </Button>
        <Button
          size="small"
          variant="secondary"
          isDisabled={count === 0}
          onPress={() => onChange(count - 1)}
        >
          {t('basket.remove')}
        </Button>
      </Flex>
      <Text as="p" color="secondary">
        {/* With an element as a value, `t` returns an element and not text. */}
        {t('basket.terms', {
          link: <Link href="https://backstage.io">{t('basket.termsLink')}</Link>,
        })}
      </Text>
    </Flex>
  );
}

/** Code outside of a component: the handlers get the API and call it when they run. */
function ReceiptPrinter({ count }: { count: number }) {
  const translationApi = useApi(coreApis.translation);
  const [receipt, setReceipt] = useState<Receipt>();

  return (
    <Flex direction="column" gap="2" align="start">
      <Flex gap="2">
        <Button
          size="small"
          variant="secondary"
          onPress={() => setReceipt(receiptNow(translationApi, count))}
        >
          Receipt now
        </Button>
        <Button
          size="small"
          variant="secondary"
          onPress={() => receiptWhenReady(translationApi, count).then(setReceipt)}
        >
          Receipt when ready
        </Button>
      </Flex>
      {receipt && (
        <Text as="p" role="status" aria-label="Receipt">
          {receipt.text} <Text color="secondary">(ready: {String(receipt.ready)})</Text>
        </Text>
      )}
    </Flex>
  );
}

function BakeryPage() {
  const [count, setCount] = useState(0);
  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <LanguageSwitch />
        <Basket count={count} onChange={setCount} />
        <ReceiptPrinter count={count} />
      </Flex>
    </Box>
  );
}

const bakeryPage = PageBlueprint.make({
  params: {
    path: '/',
    // A message as the title: the header and the navigation translate it.
    title: bakeryTranslationRef('page.title'),
    icon: <RiCake3Line />,
    routeRef: createRouteRef(),
    loader: async () => <BakeryPage />,
  },
});

export const bakeryPlugin = createFrontendPlugin({
  pluginId: 'bakery',
  extensions: [bakeryPage],
});
