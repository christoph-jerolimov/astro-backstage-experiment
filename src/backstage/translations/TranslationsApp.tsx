import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { weatherPlugin } from './weatherPlugin';
import { weatherTranslationsModule } from './weatherTranslationsModule';

const features = [weatherPlugin, weatherTranslationsModule];

/** The languages a reader can choose, the app has only English without this config. */
const extensions = [{ 'api:app/app-language': { config: { availableLanguages: ['en', 'de'] } } }];

export default function TranslationsApp() {
  return (
    <EmbeddedBackstageApp title="Translations app" features={features} extensions={extensions} />
  );
}
