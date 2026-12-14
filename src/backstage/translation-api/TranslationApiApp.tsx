import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { bakeryPlugin } from './bakeryPlugin';
import { memoryLanguageModule } from './memoryLanguageModule';

const features = [bakeryPlugin, memoryLanguageModule];

export default function TranslationApiApp() {
  return <EmbeddedBackstageApp title="Translation API app" features={features} />;
}
