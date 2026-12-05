import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  createTranslationRef,
  PageBlueprint,
  useApi,
  useTranslationRef,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text, ToggleButton, ToggleButtonGroup } from '@backstage/ui';
import { RiSunCloudyLine } from '@remixicon/react';
import { useEffect, useState } from 'react';

/** The messages of the plugin in English, they are also the keys for all other languages. */
export const weatherTranslationRef = createTranslationRef({
  id: 'weather',
  messages: {
    title: 'Weather',
    greeting: 'Good morning!',
    forecast: 'It will be sunny in {{city}} today.',
    language: 'Language',
  },
});

const languageNames: Record<string, string> = { en: 'English', de: 'Deutsch' };

function useLanguage() {
  const languageApi = useApi(coreApis.appLanguage);
  const [language, setLanguage] = useState(languageApi.getLanguage().language);
  useEffect(() => {
    const subscription = languageApi.language$().subscribe((next) => setLanguage(next.language));
    return () => subscription.unsubscribe();
  }, [languageApi]);
  return { language, languageApi };
}

function WeatherPage() {
  // `t` only accepts the keys of the translation ref, and the values a message needs.
  const { t } = useTranslationRef(weatherTranslationRef);
  const { language, languageApi } = useLanguage();
  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Text as="p" variant="title-small">
          {t('greeting')}
        </Text>
        <Text as="p" role="status">
          {t('forecast', { city: 'Hamburg' })}
        </Text>
        <ToggleButtonGroup
          aria-label={t('language')}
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
      </Flex>
    </Box>
  );
}

const weatherPage = PageBlueprint.make({
  params: {
    path: '/',
    // A message of a translation ref as title, in the header and in the navigation.
    title: weatherTranslationRef('title'),
    icon: <RiSunCloudyLine />,
    routeRef: createRouteRef(),
    loader: async () => <WeatherPage />,
  },
});

export const weatherPlugin = createFrontendPlugin({
  pluginId: 'weather',
  extensions: [weatherPage],
});
