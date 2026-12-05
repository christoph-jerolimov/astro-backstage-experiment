import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { customComponentsModule } from './customComponentsModule';
import { playgroundPlugin } from './playgroundPlugin';

const features = [playgroundPlugin, customComponentsModule];

export default function SwappableComponentsApp() {
  return <EmbeddedBackstageApp title="Swappable components app" features={features} />;
}
