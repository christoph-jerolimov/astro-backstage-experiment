import {
  createFrontendModule,
  createTranslationMessages,
  createTranslationResource,
} from '@backstage/frontend-plugin-api';
import { TranslationBlueprint } from '@backstage/plugin-app-react';
import { userSettingsTranslationRef } from '@backstage/plugin-user-settings';

/**
 * The texts of the settings page that this portal has in German. All others stay English,
 * and so do the titles of the page and of its tabs: they are not messages of the plugin.
 */
export const germanMessages = {
  'profileCard.title': 'Profil',
  'signOutMenu.title': 'Abmelden',
  'appearanceCard.title': 'Darstellung',
  'themeToggle.title': 'Design',
  'themeToggle.description': 'Helles oder dunkles Design wählen',
  'themeToggle.names.light': 'Hell',
  'themeToggle.names.dark': 'Dunkel',
  'themeToggle.names.auto': 'Automatisch',
  'languageToggle.title': 'Sprache',
  'languageToggle.description': 'Die Sprache ändern',
  'pinToggle.title': 'Seitenleiste anheften',
  'pinToggle.description': 'Die Seitenleiste klappt nicht mehr ein',
  'identityCard.title': 'Backstage-Identität',
  'identityCard.userEntity': 'Benutzer',
  'identityCard.ownershipEntities': 'Besitzt als',
  'authProviders.title': 'Verfügbare Dienste',
  'defaultProviderSettings.description': 'Zugriff auf die APIs und Identitäten von {{provider}}',
  'providerSettingsItem.buttonTitle.signIn': 'Anmelden',
  'providerSettingsItem.buttonTitle.signOut': 'Abmelden',
  'featureFlags.title': 'Feature-Flags',
  'featureFlags.description': 'Bitte laden Sie die Seite nach einer Änderung neu',
} as const;

/**
 * A second language for the user settings plugin. The administrators of a portal install
 * translations like this one, the person only chooses the language.
 */
export const germanSettingsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    TranslationBlueprint.make({
      name: 'user-settings-de',
      params: {
        resource: createTranslationResource({
          ref: userSettingsTranslationRef,
          translations: {
            de: async () => ({
              default: createTranslationMessages({
                ref: userSettingsTranslationRef,
                full: false,
                messages: germanMessages,
              }),
            }),
          },
        }),
      },
    }),
  ],
});
