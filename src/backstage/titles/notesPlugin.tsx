import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  createTranslationRef,
  PageBlueprint,
  SubPageBlueprint,
  useApi,
  useTranslationRef,
} from '@backstage/frontend-plugin-api';
import { EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Box, Flex, Text, ToggleButton, ToggleButtonGroup } from '@backstage/ui';
import { RiStickyNoteLine } from '@remixicon/react';
import { useEffect, useState } from 'react';

/** The messages of the plugin in English: the titles, and the texts of the components. */
export const notesTranslationRef = createTranslationRef({
  id: 'notes',
  messages: {
    page: {
      title: 'Notes',
    },
    mine: {
      title: 'My notes',
      text: 'You have {{count}} notes.',
    },
    shared: {
      title: 'Shared notes',
      text: 'Nobody shared a note with you.',
    },
    entity: {
      title: 'Notes',
      text: 'No notes about this entity.',
    },
    language: 'Language',
  },
});

const languageNames: Record<string, string> = { en: 'English', de: 'Deutsch' };

/** A switch for the language of the app. A real app has it in its settings. */
function LanguageSwitch() {
  const { t } = useTranslationRef(notesTranslationRef);
  const languageApi = useApi(coreApis.appLanguage);
  const [language, setLanguage] = useState(languageApi.getLanguage().language);
  useEffect(() => {
    const subscription = languageApi.language$().subscribe((next) => setLanguage(next.language));
    return () => subscription.unsubscribe();
  }, [languageApi]);
  return (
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
  );
}

function Content({ text }: { text: string }) {
  return (
    <Flex direction="column" gap="4" align="start">
      <Text as="p">{text}</Text>
      <LanguageSwitch />
    </Flex>
  );
}

function MyNotes() {
  const { t } = useTranslationRef(notesTranslationRef);
  return (
    <Box p="4">
      <Content text={t('mine.text', { count: 3 })} />
    </Box>
  );
}

function SharedNotes() {
  const { t } = useTranslationRef(notesTranslationRef);
  return (
    <Box p="4">
      <Content text={t('shared.text')} />
    </Box>
  );
}

function EntityNotes() {
  const { t } = useTranslationRef(notesTranslationRef);
  return <Content text={t('entity.text')} />;
}

const notesPage = PageBlueprint.make({
  params: {
    path: '/notes',
    // A translation ref is a function: with a key, it returns a reference to that message.
    // The title is in the header of the page and in the navigation.
    title: notesTranslationRef('page.title'),
    icon: <RiStickyNoteLine />,
    routeRef: createRouteRef(),
  },
});

const myNotes = SubPageBlueprint.make({
  name: 'mine',
  params: {
    path: 'mine',
    // The title of the tab.
    title: notesTranslationRef('mine.title'),
    loader: async () => <MyNotes />,
  },
});

const sharedNotes = SubPageBlueprint.make({
  name: 'shared',
  params: {
    path: 'shared',
    title: notesTranslationRef('shared.title'),
    loader: async () => <SharedNotes />,
  },
});

const entityNotes = EntityContentBlueprint.make({
  params: {
    path: '/notes',
    // The title of the tab on the entity page.
    title: notesTranslationRef('entity.title'),
    loader: async () => <EntityNotes />,
  },
});

export const notesPlugin = createFrontendPlugin({
  pluginId: 'notes',
  extensions: [notesPage, myNotes, sharedNotes, entityNotes],
});
