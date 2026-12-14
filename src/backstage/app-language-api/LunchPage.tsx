import {
  coreApis,
  useApi,
  useTranslationRef,
  type AppLanguageApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text, ToggleButton, ToggleButtonGroup } from '@backstage/ui';
import { useEffect, useState } from 'react';
import { lunchTranslationRef } from './lunchTranslations';

/** The selected language. The component renders again when another one is selected. */
function useLanguage(appLanguageApi: AppLanguageApi): string {
  const [language, setLanguage] = useState(appLanguageApi.getLanguage().language);
  useEffect(() => {
    // The observable sends the current language first, and then every change.
    const subscription = appLanguageApi.language$().subscribe((next) => setLanguage(next.language));
    return () => subscription.unsubscribe();
  }, [appLanguageApi]);
  return language;
}

// A fixed day, the page must look the same on every day.
const day = new Date(Date.UTC(2026, 11, 18));

export function LunchPage() {
  const appLanguageApi = useApi(coreApis.appLanguage);
  const language = useLanguage(appLanguageApi);
  const { languages } = appLanguageApi.getAvailableLanguages();
  // The translation API follows the language on its own, `t` needs no language.
  const { t } = useTranslationRef(lunchTranslationRef);
  const [error, setError] = useState<string>();

  // A language is a tag like `en` or `pt-BR`, the formatters of the browser take it as it is.
  const price = new Intl.NumberFormat(language, { style: 'currency', currency: 'EUR' });
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'full', timeZone: 'UTC' });
  const names = new Intl.DisplayNames([language], { type: 'language' });

  const select = (next?: string) => {
    try {
      // Without a language the API selects English.
      appLanguageApi.setLanguage(next);
      setError(undefined);
    } catch (thrown) {
      // The API throws for a language that is not in its list.
      setError(String(thrown));
    }
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Flex direction="column" gap="1" role="status" aria-label="Lunch">
          <Text as="p" variant="title-small">
            {t('dish')}
          </Text>
          <Text as="p">
            {t('price')}: {price.format(4.5)}
          </Text>
          <Text as="p">
            {t('day')}: {date.format(day)}
          </Text>
        </Flex>
        <Text as="p" color="secondary" role="status" aria-label="Language">
          getLanguage(): <code>{language}</code>, getAvailableLanguages():{' '}
          <code>{languages.join(', ')}</code>
        </Text>
        <Flex gap="2" align="center" style={{ flexWrap: 'wrap' }}>
          <ToggleButtonGroup
            aria-label="Language"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[language]}
            onSelectionChange={(keys) => select(String([...keys][0]))}
          >
            {languages.map((available) => (
              <ToggleButton key={available} id={available} size="small">
                {names.of(available)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Button size="small" variant="secondary" onPress={() => select('it')}>
            {names.of('it')}
          </Button>
          <Button size="small" variant="tertiary" onPress={() => select()}>
            setLanguage()
          </Button>
        </Flex>
        {error && (
          <Text as="p" color="danger" role="alert">
            {error}
          </Text>
        )}
      </Flex>
    </Box>
  );
}
