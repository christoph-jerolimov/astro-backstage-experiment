import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { brandThemesModule } from './brandThemesModule';
import { palettePlugin } from './palettePlugin';

const features = [palettePlugin, brandThemesModule];

export default function ThemesApp() {
  return <EmbeddedBackstageApp title="Themes app" features={features} />;
}
