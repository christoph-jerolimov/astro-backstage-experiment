import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { lunchAppModule } from './lunchAppModule';
import { lunchPlugin } from './lunchPlugin';

const features = [lunchPlugin, lunchAppModule];

export default function AppLanguageApiApp() {
  return <EmbeddedBackstageApp title="App language API app" features={features} />;
}
