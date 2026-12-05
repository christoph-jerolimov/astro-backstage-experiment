import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';
import { navWithLinksModule } from './navWithLinksModule';

const features = [servicesPlugin, navWithLinksModule];

export default function AppNavApp() {
  return <EmbeddedBackstageApp title="App nav app" features={features} />;
}
