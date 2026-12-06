import catalogPlugin from '@backstage/plugin-catalog/alpha';
import type { JsonValue } from '@backstage/types';
import { smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { notesPlugin } from './notesPlugin';
import { notesTranslationsModule } from './notesTranslationsModule';

const features = [catalogPlugin, inMemoryCatalogModule, notesPlugin, notesTranslationsModule];

const extensions: JsonValue[] = [
  ...smallCatalog,
  // The languages a reader can choose. Without this config, the app only has English.
  { 'api:app/app-language': { config: { availableLanguages: ['en', 'de'] } } },
];

export default function TitlesApp() {
  return (
    <EmbeddedBackstageApp
      title="Titles app"
      features={features}
      extensions={extensions}
      initialPath="/notes"
    />
  );
}
