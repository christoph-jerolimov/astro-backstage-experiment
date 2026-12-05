import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';
import { bottomNavLayoutModule } from './bottomNavLayoutModule';

// The module comes after the one that every app of this blog has. Of two modules that have
// an extension with the same ID, the app uses the later one.
const features = [servicesPlugin, bottomNavLayoutModule];

export default function AppLayoutApp() {
  return <EmbeddedBackstageApp title="App layout app" features={features} />;
}
